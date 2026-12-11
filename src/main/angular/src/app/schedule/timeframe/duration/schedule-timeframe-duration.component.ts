/*
 * Copyright (C) 2026 Axel Müller <axel.mueller@avanux.de>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {ControlContainer, FormGroup, FormGroupDirective} from '@angular/forms';
import {TranslateService} from '@ngx-translate/core';
import {DurationTimeframe} from './duration-timeframe';
import {ErrorMessages} from '../../../shared/error-messages';
import {TimeUtil} from '../../../shared/time-util';
import {ERROR_INPUT_REQUIRED, ErrorMessage, ValidatorType} from '../../../shared/error-message';
import {TimepickerComponent} from '../../../material/timepicker/timepicker.component';
import {ScheduleTimeframeDurationModel} from './schedule-timeframe-duration.model';

@Component({
    selector: 'app-schedule-timeframe-duration',
    templateUrl: './schedule-timeframe-duration.component.html',
    styleUrls: ['./schedule-timeframe-duration.component.scss'],
    viewProviders: [
        { provide: ControlContainer, useExisting: FormGroupDirective }
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ScheduleTimeframeDurationComponent implements OnChanges, OnInit {
  @Input()
  durationTimeframe: DurationTimeframe;
  @Input()
  enabled: boolean;
  @ViewChild('durationComponent', {static: true})
  durationComp: TimepickerComponent;
  form: FormGroup<ScheduleTimeframeDurationModel>;
  errorMessages: ErrorMessages;

  constructor(private parent: FormGroupDirective,
              private translate: TranslateService) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.form = this.parent.form;
    if (changes.durationTimeframe) {
      const timeframe = changes.durationTimeframe.currentValue;
      // the schedule may still hold a timeframe of another type if the type was changed in the form
      this.durationTimeframe = timeframe && timeframe['@class'] === DurationTimeframe.TYPE
        ? timeframe : new DurationTimeframe();
    }
  }

  ngOnInit() {
    this.errorMessages = new ErrorMessages('ScheduleTimeframeDurationComponent.error.', [
      new ErrorMessage('duration', ValidatorType.required, ERROR_INPUT_REQUIRED, true),
      new ErrorMessage('duration', ValidatorType.pattern),
    ], this.translate);
  }

  get duration() {
    return this.durationTimeframe.duration && TimeUtil.toHourMinute(this.durationTimeframe.duration);
  }

  updateModelFromForm(): DurationTimeframe | undefined {
    const duration = this.durationComp.updateModelFromForm();
    if (!duration) {
      return undefined;
    }
    this.durationTimeframe.duration = TimeUtil.toSeconds(duration);
    return this.durationTimeframe;
  }
}
