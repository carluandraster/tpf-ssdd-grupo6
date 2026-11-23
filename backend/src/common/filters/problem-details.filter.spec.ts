import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import {
  OvenbirdAuthError,
  OvenbirdError,
  OvenbirdNotFoundError,
  OvenbirdRateLimitError,
  OvenbirdValidationError,
} from '@ovenbird/node';
import { ProblemException } from '../errors/problem.exception';
import { ProblemDetailsExceptionFilter } from './problem-details.filter';

describe('ProblemDetailsExceptionFilter', () => {
  let filter: ProblemDetailsExceptionFilter;
  let statusMock: jest.Mock;
  let setHeaderMock: jest.Mock;
  let jsonMock: jest.Mock;
  let host: ArgumentsHost;

  beforeEach(() => {
    filter = new ProblemDetailsExceptionFilter();
    jsonMock = jest.fn();
    setHeaderMock = jest.fn().mockReturnThis();
    statusMock = jest.fn().mockReturnValue({
      setHeader: setHeaderMock,
      json: jsonMock,
    });

    host = {
      switchToHttp: () => ({
        getResponse: () => ({
          status: statusMock,
          setHeader: setHeaderMock,
        }),
        getRequest: () => ({ correlationId: 'test-cid' }),
      }),
    } as unknown as ArgumentsHost;
  });

  it('serializa ProblemException en formato RFC 9457', () => {
    filter.catch(
      new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'No encontrada',
      }),
      host,
    );

    expect(statusMock).toHaveBeenCalledWith(404);
    expect(setHeaderMock).toHaveBeenCalledWith('Content-Type', 'application/problem+json');
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 404,
        code: 'PET_NOT_FOUND',
        detail: 'No encontrada',
      }),
    );
  });

  it('traduce errores del SDK @ovenbird/node sin filtrar secretos', () => {
    filter.catch(new OvenbirdNotFoundError(404, 'not_found', 'missing'), host);
    expect(statusMock).toHaveBeenLastCalledWith(404);
    expect(jsonMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: 404, code: 'DEVICE_NOT_FOUND' }),
    );

    filter.catch(new OvenbirdValidationError(422, 'invalid_dp', 'bad dp'), host);
    expect(statusMock).toHaveBeenLastCalledWith(422);
    expect(jsonMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: 422, code: 'OVENBIRD_VALIDATION_ERROR' }),
    );

    filter.catch(new OvenbirdRateLimitError(429, 'rate_limit', 'slow down', 4500), host);
    expect(statusMock).toHaveBeenLastCalledWith(429);
    expect(setHeaderMock).toHaveBeenCalledWith('Retry-After', '5');
    expect(jsonMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: 429, code: 'OVENBIRD_RATE_LIMIT' }),
    );

    filter.catch(
      new OvenbirdAuthError(401, 'invalid_client', 'secret=SUPER_SECRET_KEY failed'),
      host,
    );
    expect(statusMock).toHaveBeenLastCalledWith(502);
    const authPayload = jsonMock.mock.calls.at(-1)?.[0] as { detail: string; code: string };
    expect(authPayload.code).toBe('OVENBIRD_AUTH_ERROR');
    expect(authPayload.detail).not.toContain('SUPER_SECRET_KEY');

    filter.catch(new OvenbirdError(503, 'upstream', 'down'), host);
    expect(statusMock).toHaveBeenLastCalledWith(503);
    expect(jsonMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: 503, code: 'OVENBIRD_UNAVAILABLE' }),
    );
  });
});
