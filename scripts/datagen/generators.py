import numpy as np
import pandas as pd


def chip_physics(voltage, clock, temp, activity):
    """Noise-free rules of the chip simulator.

    Returns (mean power in mW, mean critical-path delay in ns, timing-failure log-odds).
    Power = dynamic (C x activity x V^2 x f) + leakage (grows with voltage and temperature).
    Delay grows when the voltage is low and when the chip is hot; the chip fails timing
    when the delay is longer than one clock period.
    """
    voltage, clock, temp, activity = (np.asarray(v, dtype=float) for v in (voltage, clock, temp, activity))
    dynamic = 2.0 * (activity / 100) * voltage ** 2 * clock           # 2 nF switched capacitance, MHz -> mW
    leakage = 25 * voltage * np.exp(0.025 * (temp - 25))
    power = dynamic + leakage
    delay = 0.70 * voltage / (voltage - 0.35) ** 1.3 * (1 + 0.002 * (temp - 25))
    logit = 12 * (delay * clock / 1000 - 1) - 0.5                    # delay / period - 1
    return power, delay, logit


def make_chips(n=300, seed=42):
    """Beginner chip test log: 4 operating settings, 2 measured results, timing pass/fail,
    2 unneeded columns, plus a few empty cells and repeated rows to clean."""
    rng = np.random.default_rng(seed)
    voltage = rng.uniform(0.80, 1.20, n).round(2)
    clock = rng.choice(np.arange(200, 950, 50), n)
    temp = rng.integers(25, 106, n)
    activity = rng.choice(np.arange(10, 65, 5), n)
    power, delay, logit = chip_physics(voltage, clock, temp, activity)
    power = (power * rng.normal(1, 0.04, n) + rng.normal(0, 8, n)).clip(5, None).round(1)
    delay = (delay * rng.normal(1, 0.03, n)).round(3)
    fail = rng.random(n) < 1 / (1 + np.exp(-(logit + rng.normal(0, 0.6, n))))
    rows = rng.choice(list("ABCDEFGH"), n)
    cols = rng.integers(1, 13, n)
    df = pd.DataFrame({
        "chip_id": [f"C{i+1:03d}" for i in range(n)],
        "tray_slot": [f"{r}{c}" for r, c in zip(rows, cols)],
        "supply_voltage_v": voltage, "clock_mhz": clock.astype(float),
        "temperature_c": temp.astype(float), "activity_pct": activity.astype(float),
        "power_mw": power, "delay_ns": delay,
        "result": np.where(fail, "Fail", "Pass"),
    })
    for col, k in [("temperature_c", 4), ("activity_pct", 3), ("power_mw", 4), ("result", 3)]:
        df.loc[rng.choice(n, k, replace=False), col] = np.nan
    dups = df.iloc[rng.choice(n, 8, replace=False)]
    df = pd.concat([df, dups]).sort_values("chip_id", kind="stable").reset_index(drop=True)
    return df


def make_sensor_nodes(n=180, seed=21):
    """Wireless nodes in a smart building, for clustering into device types (no labels).

    Hidden types: environment sensors (rarely wake, little data, tiny current),
    motion/door sensors (wake often, some data) and camera nodes (lots of data, high current).
    """
    rng = np.random.default_rng(seed)
    centres = np.array([[6, 4, 2.0], [45, 20, 6.0], [20, 110, 30.0]])   # wake-ups/h, data kB/h, current mA
    spread = np.array([[2, 1.5, 0.6], [8, 5, 1.5], [5, 15, 5.0]])
    group = rng.choice(3, n, p=[0.45, 0.35, 0.20])
    pts = centres[group] + rng.normal(0, 1, (n, 3)) * spread[group]
    return pd.DataFrame({
        "node_id": [f"N{i+1:03d}" for i in range(n)],
        "wakeups_per_hour": pts[:, 0].clip(1, None).round(0).astype(int),
        "data_kb_per_hour": pts[:, 1].clip(0.5, None).round(1),
        "avg_current_ma": pts[:, 2].clip(0.2, None).round(2),
    })


def make_rail_log(seed=8):
    """3.3 V supply-rail voltage every 5 s for 3 hours on an embedded board, with injected faults.

    fault column is the hidden answer key: none, adc_glitch, brownout, regulator_drift.
    """
    rng = np.random.default_rng(seed)
    t = np.arange(0, 180 * 60, 5) / 60.0          # minutes
    v = 3.30 + 0.008 * np.sin(2 * np.pi * t / 1.5) + rng.normal(0, 0.005, t.size)
    fault = np.array(["none"] * t.size, dtype=object)

    for m, jump in [(24.0, 0.22), (61.5, -0.28), (118.0, 0.19)]:   # single bad ADC readings
        i = np.argmin(np.abs(t - m))
        v[i] += jump
        fault[i] = "adc_glitch"

    dip = (t >= 80) & (t < 86)                     # brown-out: a heavy load pulls the rail down
    phase = (t[dip] - 80) / 6
    v[dip] -= 0.11 * np.sin(np.pi * phase)
    fault[dip] = "brownout"

    run = t >= 160                                  # regulator drift: the voltage keeps climbing
    v[run] += 0.019 * (t[run] - 160)
    fault[run] = "regulator_drift"

    return pd.DataFrame({"time_min": t.round(3), "rail_voltage_v": v.round(4), "fault": fault})
