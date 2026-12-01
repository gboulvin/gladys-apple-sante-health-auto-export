# Apple Santé

Apple Health data (steps, heart rate, sleep, weight...) in Gladys, sent by the [Health Auto Export](https://www.healthyapps.dev/) iPhone app.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Apple Santé** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Access: **cloud**. Health Auto Export pushes its data to a public URL, relayed to your Gladys by **Gladys Plus**.

1. In the **Configuration** tab, paste your Gladys Plus Open API key in the **webhooks** block: Gladys shows the public URL.
2. In Health Auto Export, create an automation: type **REST API**, format **JSON**, paste the URL, choose the health metrics and the workouts, and the **Day** aggregation.
3. Run the automation, then press **Check the webhook** in Gladys.

The URL is a secret: anyone who knows it can send data to your Gladys. Do not share it.

Option: **Heart rate value** (minimum, average or maximum) when the export aggregates the heart rate.

## Usage

Add the **Apple Santé** device from the discovered devices. It has one sensor per metric: steps, active energy, walking + running distance, exercise time, flights climbed, sleep (hours), heart rate, resting heart rate, blood oxygen, respiratory rate, weight, body fat, systolic and diastolic blood pressure. A sensor stays empty until the app exports that metric. Energy is in kcal, distances in km, weights in kg (converted if the app uses kJ, miles or pounds). Steps, energy, distance, exercise time and flights are the total of the latest day of the export.

## Scenes and dashboards

- **Trigger "Health metric received"**: fired for each metric of an export, with the variables `metric` and `value`. Filter on the metrics you care about.
- **Trigger "Workout received"**: fired once per new workout, with `workout`, `duration_minutes`, `distance_km` and `energy_kcal`.
- **Action "Read a health metric"**: returns the last value received (`available`, `value`, `measured_at`) for the following actions of the scene. After a restart, values are unknown until the next export.
- **Widget "Health summary"**: live tiles for steps, heart rate, sleep and weight, and the time of the last export.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-apple-sante-health-auto-export/issues).
