import {Schedule} from '../../../../../main/angular/src/app/schedule/schedule';
import {RuntimeRequest} from '../../../../../main/angular/src/app/schedule/request/runtime/runtime-request';
import {DurationTimeframe} from '../../../../../main/angular/src/app/schedule/timeframe/duration/duration-timeframe';

export const runtimeRequest_durationTimeframe: Schedule[] = [
    new Schedule({
        enabled: true,
        timeframe: new DurationTimeframe({duration: 28800}),
        request: new RuntimeRequest({max: 9000}),
    }),
];
