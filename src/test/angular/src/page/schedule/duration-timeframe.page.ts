import {assertInput, inputText, selectorInputByFormControlName} from '../../shared/form';
import {DurationTimeframe} from '../../../../../main/angular/src/app/schedule/timeframe/duration/duration-timeframe';
import {TimeUtil} from '../../../../../main/angular/src/app/shared/time-util';

export class DurationTimeframePage {

  public static async setDurationTimeframe(t: TestController, durationTimeframe: DurationTimeframe, selectorPrefix: string) {
    await inputText(t, selectorInputByFormControlName('duration', selectorPrefix), TimeUtil.toHourMinute(durationTimeframe.duration));
  }
  public static async assertDurationTimeframe(t: TestController, durationTimeframe: DurationTimeframe, selectorPrefix: string) {
    await assertInput(t, selectorInputByFormControlName('duration', selectorPrefix), TimeUtil.toHourMinute(durationTimeframe.duration));
  }
}
