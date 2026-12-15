import {EvCharger} from '../../../../../main/angular/src/app/control/evcharger/ev-charger';
import {EvHttpControl} from '../../../../../main/angular/src/app/control/evcharger/http/ev-http-control';
import {EvModbusControl} from '../../../../../main/angular/src/app/control/evcharger/modbus/ev-modbus-control';
import {
  assertCheckbox,
  assertInput,
  assertSelectOption,
  clickButton,
  inputText,
  selectOption,
  selectorButton,
  selectorCheckboxByFormControlName,
  selectorCheckboxCheckedByFormControlName,
  selectorInputByFormControlName,
  selectorSelectByFormControlName,
  selectorSelectedByFormControlName,
  setCheckboxEnabled
} from '../../shared/form';
import {settings} from '../../fixture/settings/settings';
import {ControlPage} from './control.page';
import {EvchargerModbusPage} from './evcharger-modbus.page';
import {EvChargerProtocol} from '../../../../../main/angular/src/app/control/evcharger/ev-charger-protocol';
import {EvchargerHttpPage} from './evcharger-http.page';
import {ElectricVehicle} from '../../../../../main/angular/src/app/control/evcharger/electric-vehicle/electric-vehicle';
import {SideMenu} from '../side.menu.page';

export class EvchargerPage extends ControlPage {

  private static electricVehicleSelectorBase(httpReadIndex: number) {
    return `*[formarrayname="electricVehicles"] div:nth-child(${httpReadIndex + 1}) > app-electric-vehicle`;
  }

  public static async waitForPage(t: TestController) {
    await t.expect(selectorSelectByFormControlName('template').exists).ok();
  }

  public static async setEvChargerFromTemplate(t: TestController, evCharger: EvCharger, templateName: string) {
    await this.waitForPage(t);
    await selectOption(t, selectorSelectByFormControlName('template'), templateName);
    if (this.isModbusControl(evCharger) && settings.modbusSettings) {
      await EvchargerModbusPage.setIdRef(t, settings.modbusSettings[0].modbusTcpId);
    }
  }

  public static async assertEvCharger(t: TestController, evCharger: EvCharger) {
    await this.waitForPage(t);
    if(this.isModbusControl(evCharger)) {
      await EvchargerPage.assertProtocol(t, EvChargerProtocol.MODBUS.toString());
    }
    else if(this.isHttpControl(evCharger)) {
      await EvchargerPage.assertProtocol(t, EvChargerProtocol.HTTP.toString());
    }
    await EvchargerPage.assertVoltage(t, evCharger.voltage);
    await EvchargerPage.assertPhases(t, evCharger.phases);
    await EvchargerPage.assertPollInterval(t, evCharger.pollInterval);
    await EvchargerPage.assertStartChargingStateDetectionDelay(t,
      evCharger.startChargingStateDetectionDelay);
    await EvchargerPage.assertForceInitialCharging(t, evCharger.forceInitialCharging);
    if (evCharger.protocol === EvChargerProtocol.MODBUS) {
      await EvchargerModbusPage.assertEvChargerModbus(t, evCharger.modbusControl);
    }
    if (evCharger.protocol === EvChargerProtocol.HTTP) {
      await EvchargerHttpPage.assertEvChargerHttp(t, evCharger.httpControl);
    }
  }

  private static isModbusControl(evCharger: EvCharger): boolean {
    return evCharger.modbusControl && evCharger.modbusControl['@class'] === EvModbusControl.TYPE;
  }

  private static isHttpControl(evCharger: EvCharger): boolean {
    return evCharger.httpControl && evCharger.httpControl['@class'] === EvHttpControl.TYPE;
  }

  public static async setElectricVehicles(t: TestController, applianceId: string, electricVehicles: ElectricVehicle[]) {
    for (let i = 0; i < electricVehicles.length; i++) {
      await this.setElectricVehicle(t, applianceId, electricVehicles[i], i, true, i > 0, false);
    }
  }
  public static async assertElectricVehicles(t: TestController, applianceId: string, electricVehicles: ElectricVehicle[]) {
    for (let i = 0; i < electricVehicles.length; i++) {
      await this.assertElectricVehicle(t, applianceId, electricVehicles[i], i, true);
    }
  }

  public static async setElectricVehicle(t: TestController, applianceId: string, ev: ElectricVehicle, index: number,
                                         clickControl: boolean, clickAdd: boolean, clickSave: boolean) {
    if (clickControl) {
      await SideMenu.clickControl(t, applianceId);
    }
    await this.waitForPage(t);
    if (clickAdd) {
      await clickButton(t, selectorButton(undefined, 'ControlEvchargerComponent__addElectricVehicle'));
    }
    await EvchargerPage.setName(t, ev.name, index);
    await EvchargerPage.setBatteryCapacity(t, index, ev.batteryCapacity);
    await EvchargerPage.setPhasesEv(t, index, ev.phases);
    await EvchargerPage.setMaxChargePower(t, index, ev.maxChargePower);
    await EvchargerPage.setChargeLoss(t, index, ev.chargeLoss);
    await EvchargerPage.setDefaultSocManual(t, index, ev.defaultSocManual);
    await EvchargerPage.setDefaultSocOptionalEnergy(t, index, ev.defaultSocOptionalEnergy);
    if (ev.socScript) {
      await EvchargerPage.setScriptFilename(t, index, ev.socScript.script);
      await EvchargerPage.setScriptExtractionRegex(t, index, ev.socScript.extractionRegex);
    }
    if (clickSave) {
      await this.clickSave(t);
    }
  }
  public static async assertElectricVehicle(t: TestController, applianceId: string, ev: ElectricVehicle, index: number,
                                            clickControl: boolean) {
    if (clickControl) {
      await SideMenu.clickControl(t, applianceId);
    }
    await this.waitForPage(t);
    await EvchargerPage.assertName(t, ev.name, index);
    await EvchargerPage.assertBatteryCapacity(t, index, ev.batteryCapacity);
    await EvchargerPage.assertPhasesEv(t, index, ev.phases);
    await EvchargerPage.assertMaxChargePower(t, index, ev.maxChargePower);
    await EvchargerPage.assertChargeLoss(t, index, ev.chargeLoss);
    await EvchargerPage.assertDefaultSocManual(t, index, ev.defaultSocManual);
    await EvchargerPage.assertDefaultSocOptionalEnergy(t, index, ev.defaultSocOptionalEnergy);
    if (ev.socScript) {
      await EvchargerPage.assertScriptFilename(t, index, ev.socScript.script);
      await EvchargerPage.assertScriptExtractionRegex(t, index, ev.socScript.extractionRegex);
    }
  }

  public static async setProtocol(t: TestController, protocol: string) {
    await selectOption(t, selectorSelectByFormControlName('protocol'), protocol);
  }
  public static async assertProtocol(t: TestController, protocol: string) {
    await assertSelectOption(t, selectorSelectedByFormControlName('protocol'), protocol, 'ControlEvchargerComponent.protocol.');
  }

  public static async setVoltage(t: TestController, voltage: string) {
    await inputText(t, selectorInputByFormControlName('voltage'), voltage);
  }
  public static async assertVoltage(t: TestController, voltage?: number) {
    if(voltage) {
      await assertInput(t, selectorInputByFormControlName('voltage'), voltage.toString());
    }
  }

  public static async setPhases(t: TestController, phases: string) {
    await inputText(t, selectorInputByFormControlName('phases'), phases);
  }
  public static async assertPhases(t: TestController, phases?: number) {
    if(phases) {
      await assertInput(t, selectorInputByFormControlName('phases'), phases.toString());
    }
  }

  public static async setPollInterval(t: TestController, pollInterval: string) {
    await inputText(t, selectorInputByFormControlName('pollInterval'), pollInterval);
  }
  public static async assertPollInterval(t: TestController, pollInterval?: number) {
    if(pollInterval) {
      await assertInput(t, selectorInputByFormControlName('pollInterval'), pollInterval.toString());
    }
  }

  public static async setStartChargingStateDetectionDelay(t: TestController, startChargingStateDetectionDelay: string) {
    await inputText(t, selectorInputByFormControlName('startChargingStateDetectionDelay'), startChargingStateDetectionDelay);
  }
  public static async assertStartChargingStateDetectionDelay(t: TestController, startChargingStateDetectionDelay?: number) {
    if(startChargingStateDetectionDelay) {
      await assertInput(t, selectorInputByFormControlName('startChargingStateDetectionDelay'), startChargingStateDetectionDelay.toString());
    }
  }

  public static async setForceInitialCharging(t: TestController, forceInitialCharging: boolean) {
    await setCheckboxEnabled(t, selectorCheckboxByFormControlName('forceInitialCharging'), forceInitialCharging);
  }
  public static async assertForceInitialCharging(t: TestController, forceInitialCharging: boolean) {
    await assertCheckbox(t, selectorCheckboxCheckedByFormControlName('forceInitialCharging'), forceInitialCharging);
  }

  /**
   * Electric vehicle
   */

  public static async setName(t: TestController, name: string, evIndex: number) {
    await inputText(t, selectorInputByFormControlName('name', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), name);
  }
  public static async assertName(t: TestController, name: string, evIndex: number) {
    await assertInput(t, selectorInputByFormControlName('name', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), name);
  }

  public static async setBatteryCapacity(t: TestController, evIndex: number, batteryCapacity?: number) {
    await inputText(t, selectorInputByFormControlName('batteryCapacity', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), batteryCapacity?.toString());
  }
  public static async assertBatteryCapacity(t: TestController, evIndex: number, batteryCapacity?: number) {
    await assertInput(t, selectorInputByFormControlName('batteryCapacity', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), batteryCapacity?.toString());
  }

  public static async setPhasesEv(t: TestController, evIndex: number, phases?: number) {
    await inputText(t, selectorInputByFormControlName('phases', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), phases?.toString());
  }
  public static async assertPhasesEv(t: TestController, evIndex: number, phases?: number) {
    await assertInput(t, selectorInputByFormControlName('phases', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), phases?.toString());
  }

  public static async setMaxChargePower(t: TestController, evIndex: number, maxChargePower?: number) {
    await inputText(t, selectorInputByFormControlName('maxChargePower', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), maxChargePower?.toString());
  }
  public static async assertMaxChargePower(t: TestController, evIndex: number, maxChargePower?: number) {
    await assertInput(t, selectorInputByFormControlName('maxChargePower', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), maxChargePower?.toString());
  }

  public static async setChargeLoss(t: TestController, evIndex: number, chargeLoss?: number) {
    await inputText(t, selectorInputByFormControlName('chargeLoss', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), chargeLoss?.toString());
  }
  public static async assertChargeLoss(t: TestController, evIndex: number, chargeLoss?: number) {
    await assertInput(t, selectorInputByFormControlName('chargeLoss', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), chargeLoss?.toString());
  }

  public static async setDefaultSocManual(t: TestController, evIndex: number, defaultSocManual?: number) {
    await inputText(t, selectorInputByFormControlName('defaultSocManual', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), defaultSocManual?.toString());
  }
  public static async assertDefaultSocManual(t: TestController, evIndex: number, defaultSocManual?: number) {
    await assertInput(t, selectorInputByFormControlName('defaultSocManual', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), defaultSocManual?.toString());
  }

  public static async setDefaultSocOptionalEnergy(t: TestController, evIndex: number, defaultSocOptionalEnergy?: number) {
    await inputText(t, selectorInputByFormControlName('defaultSocOptionalEnergy', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), defaultSocOptionalEnergy?.toString());
  }
  public static async assertDefaultSocOptionalEnergy(t: TestController, evIndex: number, defaultSocOptionalEnergy?: number) {
    await assertInput(t, selectorInputByFormControlName('defaultSocOptionalEnergy', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), defaultSocOptionalEnergy?.toString());
  }

  public static async setScriptFilename(t: TestController, evIndex: number, scriptFilename: string) {
    await inputText(t, selectorInputByFormControlName('scriptFilename', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), scriptFilename);
  }
  public static async assertScriptFilename(t: TestController, evIndex: number, scriptFilename: string) {
    await assertInput(t, selectorInputByFormControlName('scriptFilename', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), scriptFilename);
  }

  public static async setScriptExtractionRegex(t: TestController, evIndex: number, scriptExtractionRegex: string) {
    await inputText(t, selectorInputByFormControlName('scriptExtractionRegex', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), scriptExtractionRegex);
  }
  public static async assertScriptExtractionRegex(t: TestController, evIndex: number, scriptExtractionRegex: string) {
    await assertInput(t, selectorInputByFormControlName('scriptExtractionRegex', undefined,
      EvchargerPage.electricVehicleSelectorBase(evIndex)), scriptExtractionRegex);
  }
}
