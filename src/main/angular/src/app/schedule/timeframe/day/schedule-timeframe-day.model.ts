import {FormControl} from '@angular/forms';

export interface ScheduleTimeframeDayModel {
  allDay: FormControl<boolean>;
  daysOfWeekValues: FormControl<number[]>;
}
