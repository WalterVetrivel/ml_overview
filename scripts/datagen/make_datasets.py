import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generators as g

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
g.make_chips().to_csv(f"{out}/chips.csv", index=False)
g.make_sensor_nodes().to_csv(f"{out}/sensor_nodes.csv", index=False)
g.make_rail_log().to_csv(f"{out}/supply_voltage_log.csv", index=False)
print(sorted(os.listdir(out)))
