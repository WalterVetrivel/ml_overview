# Data

Simulated datasets from the lab notebooks. The site uses the same data as the labs.

| File | Rows | Columns |
| --- | --- | --- |
| `chips.csv` | 308 | chip_id, tray_slot, supply_voltage_v, clock_mhz, temperature_c, activity_pct, power_mw, delay_ns, result |
| `sensor_nodes.csv` | 180 | node_id, wakeups_per_hour, data_kb_per_hour, avg_current_ma |
| `supply_voltage_log.csv` | 2,160 | time_min, rail_voltage_v, fault |

- `chips.csv` is a chip test log: one processor design run at different supply voltages, clocks, temperatures and workloads. Power follows dynamic power (activity × C × V² × f) plus leakage that grows with temperature. A chip fails when its slowest path is longer than one clock period. It is the raw log that Lab 1 cleans, so it has empty and repeated rows on purpose.
- `sensor_nodes.csv` lists wireless nodes in a smart building, with three hidden types: environment sensors, motion sensors and camera nodes.
- `supply_voltage_log.csv` is a 3.3 V supply rail read every 5 s for 3 hours, with ADC glitches, a brown-out near 80 minutes and regulator drift from 160 minutes. The `fault` column is the answer key and is hidden from the models.

To make the files again (needs Python with numpy and pandas):

```sh
python3 scripts/datagen/make_datasets.py data
```

`npm run data` (`scripts/build-data.ts`) checks every value against its column type and writes typed JSON to `src/lib/data/generated/`. It runs on install and before `dev`, `check` and `build`, so the generated files are not committed. Empty cells become `null`.
