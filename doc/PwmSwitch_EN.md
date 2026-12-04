# PWM switch
A PWM switch enables the control of consumers with **variable power consumption** if they can be controlled via [PWM (pulse width modulation)](https://en.wikipedia.org/wiki/Pulse-width_modulation). For this purpose, the *Smart Appliance Enabler* uses the [Linuxfs provider of Pi4J](https://www.pi4j.com/documentation/io-types/pwm/), which only supports hardware PWM (available from Raspberry Pi 4).

On the Raspberry Pi, [PWM must be enabled first](https://www.pi4j.com/documentation/io-types/pwm/#pwm-gpios-1). On my Raspberry Pi 5 with Raspberry Pi OS Trixie, I added the following line at the end of the file `/boot/firmware/config.txt` after `[all]` in order to configure GPIO 18 as PWM output:
```shell
dtoverlay=pwm,pin=18
```
The change only takes effect after a restart of the Raspberry Pi!

To configure a PWM switch in the *Smart Appliance Enabler*, the PWM chip and the PWM channel must be specified in addition to the GPIO port. These depend on the hardware used. The assignment of GPIO 18 to PWM chips and channels can be displayed with the following command:

```bash
$ pinctrl get 18
18: a3    pd | lo // GPIO18 = PWM0_CHAN2
```
On a Raspberry Pi 5, GPIO 18 is assigned to PWM chip 0 and PWM channel 2.

In addition to GPIO port, PWM chip and PWM channel, at least the PWM frequency must be specified, which determines how often per second the PWM signal is transmitted. The reciprocal of the PWM frequency is the maximum duration of a PWM signal, i.e. with a PWM frequency of 50Hz the maximum duration of a PWM signal is 1/50s = 20ms.

![PWM Switch](../pics/fe/PwmSwitch_EN.png)

In the [Device Settings](Appliance_EN.md) a value for the *Min. power consumption* must be entered. In addition, an [Excess Energy Schedule](Schedules_EN.md) must be configured.

From the desired power consumption and the values configured in the *Smart Appliance Enabler* for *Min. power consumption*, *Max. power consumption*, *min. duty cycle* and *max. duty cycle*, the *Smart Appliance Enabler* calculates the duty cycle of the PWM signal, which is then output via the specified GPIO port. The higher the desired power consumption, the higher the duty cycle. If a duty cycle of 0 is calculated, the GPIO output is set to LOW.

## No min. and max. duty cycle specified
The desired power consumption is translated by the *Smart Appliance Enabler* in such a way that a duty cycle of 0% corresponds to the *Min. power consumption* configured in the *Smart Appliance Enabler* and a duty cycle of 100% corresponds to the *Max. power consumption* configured in the *Smart Appliance Enabler*.

## Min. and/or max. duty cycle specified
The desired power consumption is translated by the *Smart Appliance Enabler* in such a way that the min. duty cycle corresponds to the *Min. power consumption* configured in the *Smart Appliance Enabler* and the max. duty cycle corresponds to the *Max. power consumption* configured in the *Smart Appliance Enabler*.


## Example: model making servo
Model making servos are controlled via PWM signals, whereby the position of the servo arm is determined by the duty cycle of the PWM signal. The PWM frequency is usually 50Hz. The left stop has a duty cycle of approx. 3% (1ms pulse duration), the middle position a duty cycle of approx. 7.25% (1.5ms pulse duration) and the right stop a duty cycle of approx. 11.5% (2ms pulse duration).

## Log
If a device (here `F-00000001-000000000003-00`) is controlled with a configured PWM switch, the control commands can be displayed in the [Log](Logging_EN.md) with the following command:

```console
$ grep "c.PwmSwitch" /tmp/rolling-2026-05-27.log | grep F-00000001-000000000003-00
2026-05-27 14:38:15,290 DEBUG [Thread-3] d.a.s.c.PwmSwitch [PwmSwitch.java:121] F-00000001-000000000003-00: configured: minPowerConsumption=2000 maxPowerConsumption=10000
2026-05-27 14:38:15,786 DEBUG [Thread-3] d.a.s.c.PwmSwitch [PwmSwitch.java:134] F-00000001-000000000003-00: Starting for GPIO 18
2026-05-27 14:38:15,797 INFO [Thread-3] d.a.s.c.PwmSwitch [PwmSwitch.java:218] F-00000001-000000000003-00: Setting GPIO 18 duty cycle to 0.0% (0 ms)
2026-05-27 14:38:15,797 DEBUG [Thread-3] d.a.s.c.PwmSwitch [PwmSwitch.java:139] F-00000001-000000000003-00: GPIO=18 pwmChip=0 pwmChannel=2 pwmFrequency=50 minDutyCycle=3.0(0 ms) maxDutyCycle=11.5(2 ms)
[...]
2026-05-27 15:01:28,233 INFO [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:194] F-00000001-000000000003-00: Setting power to 2000W
2026-05-27 15:01:28,233 DEBUG [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:213] F-00000001-000000000003-00: Calculated duty cycle=3.0% from power ratio=0.0
2026-05-27 15:01:28,233 INFO [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:218] F-00000001-000000000003-00: Setting GPIO 18 duty cycle to 3.0% (0 ms)
[...]
026-05-27 14:41:38,656 INFO [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:194] F-00000001-000000000003-00: Setting power to 10000W
2026-05-27 14:41:38,656 DEBUG [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:213] F-00000001-000000000003-00: Calculated duty cycle=11.5% from power ratio=1.0
2026-05-27 14:41:38,657 INFO [MQTT Call: F-00000001-000000000003-00-PwmSwitch-0] d.a.s.c.PwmSwitch [PwmSwitch.java:218] F-00000001-000000000003-00: Setting GPIO 18 duty cycle to 11.5% (2 ms)
```

*Webmin*: In [View Logfile](Logging_EN.md#user-content-webmin-logs) enter `c.PwmSwitch` after `Only show lines with text` and press refresh.