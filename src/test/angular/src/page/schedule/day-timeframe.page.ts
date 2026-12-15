import {
  assertInput, assertRadioSelected, assertSelectOptionMulti,
  inputText, selectOptionMulti, setRadioSelected,
  selectorRadioButtonsByFormControlName,
  selectorInputByFormControlName,
  selectorSelectByFormControlName,
  selectorSelectedByFormControlName
} from '../../shared/form';
import {DayTimeframe} from '../../../../../main/angular/src/app/schedule/timeframe/day/day-timeframe';
import {isDebug} from '../../shared/helper';
import {getTranslation} from '../../shared/ngx-translate';
import {TimeUtil} from '../../../../../main/angular/src/app/shared/time-util';

export class DayTimeframePage {

  public static async setDayTimeframe(t: TestController, dayTimeframe: DayTimeframe, selectorPrefix: string) {
    const allDay = this.isAllDay(dayTimeframe);
    await setRadioSelected(t, selectorRadioButtonsByFormControlName('allDay', selectorPrefix), allDay ? 0 : 1);
    if (!allDay) {
      await this.setStartTime(t, TimeUtil.timestringFromTimeOfDay(dayTimeframe.start!), selectorPrefix);
      await this.setEndTime(t, TimeUtil.timestringFromTimeOfDay(dayTimeframe.end!), selectorPrefix);
    }
    if(dayTimeframe.daysOfWeekValues) {
      await this.setDaysOfWeek(t, dayTimeframe.daysOfWeekValues, selectorPrefix);
    }
  }
  public static async assertDayTimeframe(t: TestController, dayTimeframe: DayTimeframe, selectorPrefix: string) {
    const allDay = this.isAllDay(dayTimeframe);
    await assertRadioSelected(t, selectorRadioButtonsByFormControlName('allDay', selectorPrefix), allDay ? 0 : 1);
    await this.assertStartTime(t, allDay ? '00:00' : TimeUtil.timestringFromTimeOfDay(dayTimeframe.start!), selectorPrefix);
    await this.assertEndTime(t, allDay ? '23:59' : TimeUtil.timestringFromTimeOfDay(dayTimeframe.end!), selectorPrefix);
    if(dayTimeframe.daysOfWeekValues) {
      await this.assertDaysOfWeek(t, dayTimeframe.daysOfWeekValues, selectorPrefix);
    }
  }

  private static isAllDay(dayTimeframe: DayTimeframe) {
    return !(dayTimeframe.start || dayTimeframe.end);
  }

  public static async setStartTime(t: TestController, startTime: string, selectorPrefix: string) {
    await inputText(t, selectorInputByFormControlName('startTime', selectorPrefix), startTime);
    await t.pressKey('esc'); // close multi select overlay
  }
  public static async assertStartTime(t: TestController, startTime: string, selectorPrefix: string) {
    await assertInput(t, selectorInputByFormControlName('startTime', selectorPrefix), startTime);
  }

  public static async setEndTime(t: TestController, endTime: string, selectorPrefix: string) {
    await inputText(t, selectorInputByFormControlName('endTime', selectorPrefix), endTime);
    await t.pressKey('esc'); // close multi select overlay
  }
  public static async assertEndTime(t: TestController, endTime: string, selectorPrefix: string) {
    await assertInput(t, selectorInputByFormControlName('endTime', selectorPrefix), endTime);
  }

  public static async setDaysOfWeek(t: TestController, daysOfWeek: number[], selectorPrefix: string) {
    await selectOptionMulti(t, selectorSelectByFormControlName('daysOfWeekValues', selectorPrefix), daysOfWeek);
  }
  public static async assertDaysOfWeek(t: TestController, daysOfWeek: number[], selectorPrefix: string) {
    const dayOfWeekNames = [];
    if (daysOfWeek.includes(1)) {
      dayOfWeekNames.push('monday');
    }
    if (daysOfWeek.includes(2)) {
      dayOfWeekNames.push('tuesday');
    }
    if (daysOfWeek.includes(3)) {
      dayOfWeekNames.push('wednesday');
    }
    if (daysOfWeek.includes(4)) {
      dayOfWeekNames.push('thursday');
    }
    if (daysOfWeek.includes(5)) {
      dayOfWeekNames.push('friday');
    }
    if (daysOfWeek.includes(6)) {
      dayOfWeekNames.push('saturday');
    }
    if (daysOfWeek.includes(7)) {
      dayOfWeekNames.push('sunday');
    }
    if (daysOfWeek.includes(8)) {
      dayOfWeekNames.push('holiday');
    }
    await assertSelectOptionMulti(t, selectorSelectByFormControlName('daysOfWeekValues', selectorPrefix), dayOfWeekNames, 'daysOfWeek_');
  }
}
