# Chirpstack Help - v3 and v4

General notes for enLink devices when set up for EU868.

## Chirpstack v3

### Service Profiles

- Minimum allowed data-rate = **0**
- Maximum allowed data-rate = **5**

## Chirpstack v3 and v4

### Device Profiles

- LoRaWAN MAC Version = **1.0.2**
- Regional Parameters revision = **B**
- Max EIRP (Chirpstack v3) = **14**

## Sample codec files
> We have included separate example codec files in the `archive` folder for each type of enLink model. This makes it easier when using the 'measurements' feature in Chirpstack v4. </br>
> They are not required by Chirpstack, as the general codec, `enLink - Chirpstack codec.js`, works for all models. </br>
> The archived codecs are up to date with firmware v7.29 (December 2026), and the Air/Air-X codec with v7.30. They decode the firmware version that starts the first uplink after power-up, and the next after the downlink `A5 01 00`, and name the downlink replies as the general codec does. Each keeps the output names it had, so existing measurements are not affected, and each runs on Chirpstack v3 and v4. </br>
> There is no archived codec for the RAQ, including the FGS: use the general codec.
If someone requires help in updating these files please contact us.
