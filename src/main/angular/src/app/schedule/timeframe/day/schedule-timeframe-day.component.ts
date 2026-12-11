import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';
import {ControlContainer, FormControl, FormGroup, FormGroupDirective} from '@angular/forms';
import {DayTimeframe} from './day-timeframe';
import {ErrorMessages} from '../../../shared/error-messages';
import {TimeOfDay} from '../../time-of-day';
import {DayOfWeek, DaysOfWeek} from '../../../shared/days-of-week';
import {TimeUtil} from '../../../shared/time-util';
import {ERROR_INPUT_REQUIRED, ErrorMessage, ValidatorType} from '../../../shared/error-message';
import {ErrorMessageHandler} from '../../../shared/error-message-handler';
import {Logger} from '../../../log/logger';
import {TimepickerComponent} from '../../../material/timepicker/timepicker.component';
import {ScheduleTimeframeDayModel} from './schedule-timeframe-day.model';
import {isRequired} from 'src/app/shared/form-util';

@Component({
    selector: 'app-schedule-timeframe-day',
    templateUrl: './schedule-timeframe-day.component.html',
    styleUrls: ['./schedule-timeframe-day.component.scss'],
    viewProviders: [
        { provide: ControlContainer, useExisting: FormGroupDirective }
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ScheduleTimeframeDayComponent implements OnChanges, OnInit {
  static readonly DEFAULT_START = '00:00';
  static readonly DEFAULT_END = '23:59';
  @Input()
  dayTimeFrame: DayTimeframe;
  @Input()
  enabled: boolean;
  @ViewChild('startTimeComponent', {static: true})
  startTimeComp: TimepickerComponent;
  @ViewChild('endTimeComponent', {static: true})
  endTimeComp: TimepickerComponent;
  form: FormGroup<ScheduleTimeframeDayModel>;
  daysOfWeek: DayOfWeek[];
  errors: { [key: string]: string } = {};
  errorMessages: ErrorMessages;
  errorMessageHandler: ErrorMessageHandler;

  constructor(private logger: Logger,
              private parent: FormGroupDirective,
              private translate: TranslateService
  ) {
    this.errorMessageHandler = new ErrorMessageHandler(logger);
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.form = this.parent.form;
    if (changes.dayTimeFrame) {
      // a timeframe of another type may still be set if the type was changed in the form
      if (changes.dayTimeFrame.currentValue?.['@class'] === DayTimeframe.TYPE) {
        this.dayTimeFrame = changes.dayTimeFrame.currentValue;
      } else {
        this.dayTimeFrame = new DayTimeframe();
      }
      this.expandParentForm();
    }
    if (changes.enabled && !changes.enabled.firstChange) {
      this.setEnabled(changes.enabled.currentValue);
    }
  }

  ngOnInit() {
    DaysOfWeek.getDows(this.translate).subscribe(daysOfWeek => this.daysOfWeek = daysOfWeek);
    this.errorMessages = new ErrorMessages('ScheduleTimeframeDayComponent.error.', [
      new ErrorMessage('startTime', ValidatorType.required, ERROR_INPUT_REQUIRED, true),
      new ErrorMessage('startTime', ValidatorType.pattern),
      new ErrorMessage('endTime', ValidatorType.required, ERROR_INPUT_REQUIRED, true),
      new ErrorMessage('endTime', ValidatorType.pattern),
    ], this.translate);
    this.expandParentForm();
    this.form.statusChanges.subscribe(() => {
      this.errors = this.errorMessageHandler.applyErrorMessages(this.form, this.errorMessages);
    });
  }

  get allDay(): boolean {
    return this.form.controls.allDay.value;
  }

  get startTime() {
    if (this.allDay) {
      return ScheduleTimeframeDayComponent.DEFAULT_START;
    }
    return this.dayTimeFrame.start && TimeUtil.timestringFromTimeOfDay(this.dayTimeFrame.start);
  }

  get endTime() {
    if (this.allDay) {
      return ScheduleTimeframeDayComponent.DEFAULT_END;
    }
    return this.dayTimeFrame.end && TimeUtil.timestringFromTimeOfDay(this.dayTimeFrame.end);
  }

  get daysOfWeekValues() {
    return this.dayTimeFrame.daysOfWeek && TimeUtil.toDayOfWeekValues(this.dayTimeFrame.daysOfWeek);
  }

  setEnabled(enabled: boolean) {
    if (enabled) {
      this.form.controls.allDay.enable();
      this.form.controls.daysOfWeekValues.enable();
    } else {
      this.form.controls.allDay.disable();
      this.form.controls.daysOfWeekValues.disable();
    }
  }

  isRequired(formControlName: string) {
    return isRequired(this.form, formControlName);
  }

  expandParentForm() {
    // start and end are optional; without them the timeframe covers the whole day
    this.form.addControl('allDay', new FormControl(!(this.dayTimeFrame.start || this.dayTimeFrame.end)));
    this.form.addControl('daysOfWeekValues', new FormControl(this.daysOfWeekValues));
  }

  updateModelFromForm(): DayTimeframe | undefined {
    const daysOfWeekValues = this.form.controls.daysOfWeekValues.value;
    const allDay = this.allDay;
    const startTime = allDay ? undefined : this.startTimeComp.updateModelFromForm();
    const endTime = allDay ? undefined : this.endTimeComp.updateModelFromForm();

    if (!(allDay || daysOfWeekValues || startTime || endTime)) {
      return undefined;
    }

    this.dayTimeFrame.daysOfWeek = TimeUtil.toDaysOfWeek(daysOfWeekValues);
    this.dayTimeFrame.start = startTime ? TimeOfDay.fromString(startTime) : undefined;
    this.dayTimeFrame.end = endTime ? TimeOfDay.fromString(endTime) : undefined;
    return this.dayTimeFrame;
  }
}
