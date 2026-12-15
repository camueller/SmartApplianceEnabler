import {Schedule} from '../../../../../main/angular/src/app/schedule/schedule';
import {RuntimeRequest} from '../../../../../main/angular/src/app/schedule/request/runtime/runtime-request';
import {DayTimeframe} from '../../../../../main/angular/src/app/schedule/timeframe/day/day-timeframe';

export const runtimeRequest_dayTimeframe_allday: Schedule[] = [
    new Schedule({
        enabled: true,
        timeframe: new DayTimeframe(),
        request: new RuntimeRequest({max: 9000}),
    }),
];
