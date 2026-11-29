# Problem statement alignment

> Create a GenAI-powered assistant that helps families and communities navigate severe winter
> smog. Suggest low-emission daily routines, indoor air quality hacks and sustainable
> alternatives tailored to their location and lifestyle, while clearly explaining the direct
> impact of their choices.

| Requirement                 | How it is met                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| GenAI-powered               | Gemini writes a short, friendly summary of the plan, in the user's language (`src/summary.ts`)                                |
| Families and communities    | "Children, elders or asthma at home" switches on extra protection; plain-language steps                                       |
| Reaches Indian households   | Full Hindi (हिन्दी) interface, plan and AI summary, not just English                                                           |
| Low-emission daily routines | Leave the car, move exercise indoors, ventilate at the cleanest time of day                                                   |
| Indoor air quality hacks    | Damp-mop, no incense or coils, kitchen exhaust, or purifier use, depending on the home                                        |
| Sustainable alternatives    | Bus, metro or carpool instead of driving alone; layers and electric heat instead of burning                                   |
| Tailored to location        | The user's city names the plan and the CPCB band for their AQI sets which advice applies; live location lookup is a next step |
| Tailored to lifestyle       | Commute mode, purifier ownership and household vulnerability change the plan                                                  |
| Explains direct impact      | Every step carries an impact line, including a computed CO2 saving for the car switch                                         |

Scope is deliberately small: one form, one plan, one optional AI call.
