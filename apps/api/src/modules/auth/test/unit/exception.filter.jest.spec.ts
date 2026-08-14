import {
    ArgumentsHost,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { SilentExceptionFilter } from '../../filter/exception.filter';

describe('SilentExceptionFilter', () => {
  let filter: SilentExceptionFilter;

  const sendMock = jest.fn();
  const statusMock = jest.fn().mockReturnValue({
    send: sendMock,
  });
  const getResponseMock = jest.fn().mockReturnValue({
    status: statusMock,
  });
  const switchToHttpMock = jest.fn().mockReturnValue({
    getResponse: getResponseMock,
  });

  const mockHost = {
    switchToHttp: switchToHttpMock,
  } as unknown as ArgumentsHost;

  beforeEach(() => {
    filter = new SilentExceptionFilter();
    jest.clearAllMocks();
  });

  it('should handle UnauthorizedException correctly', () => {
    const exception = new UnauthorizedException('Unauthorized access');

    filter.catch(exception, mockHost);

    expect(switchToHttpMock).toHaveBeenCalledTimes(1);
    expect(getResponseMock).toHaveBeenCalledTimes(1);
    expect(statusMock).toHaveBeenCalledWith(401);
    expect(sendMock).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Unauthorized access',
    });
  });

  it('should handle NotFoundException correctly', () => {
    const exception = new NotFoundException('Resource not found');

    filter.catch(exception, mockHost);

    expect(switchToHttpMock).toHaveBeenCalledTimes(1);
    expect(getResponseMock).toHaveBeenCalledTimes(1);
    expect(statusMock).toHaveBeenCalledWith(404);
    expect(sendMock).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'Resource not found',
    });
  });

  it('should fallback to "Error" when exception.message is empty', () => {
    const exception = new UnauthorizedException();
    exception.message = '';

    filter.catch(exception, mockHost);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(sendMock).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Error',
    });
  });
});
