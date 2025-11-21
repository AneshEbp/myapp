import {
  UseInterceptors,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';

import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { plainToClass } from 'class-transformer';

// export class SerializeInterceptor implements NestInterceptor {
//   intercept(context: ExecutionContext, handler: CallHandler): Observable<any> {
//     //run sth before a request is handled
//     // by the request handler

//     console.log('I m running befire the handler', context);
//     return handler.handle().pipe(
//       map((data: any) => {
//         //run something before the response is send out
//         console.log("I m ruuning before response is sent out", data)
//       }),
//     );
//   }
// }
//custom decoretors

interface ClassConstructor {
  new (...args: any[]): {};
}
export function Serialize(dto: ClassConstructor) {
  return UseInterceptors(new SerializeInterceptor(dto));
}

export class SerializeInterceptor implements NestInterceptor {
  constructor(private dto: any) {}
  intercept(context: ExecutionContext, handler: CallHandler): Observable<any> {
    return handler.handle().pipe(
      map((data: any) => {
        return plainToClass(this.dto, data, {
          excludeExtraneousValues: true,
        });
      }),
    );
  }
}
