import axios from 'axios';
import { TSDBImageProxyController } from './theSportsDBImage.proxy';

jest.mock('axios');

describe('TSDBImageProxyController CORS headers', () => {
  const mockedAxios = axios as jest.Mocked<typeof axios>;

  beforeEach(() => {
    mockedAxios.get.mockResolvedValue({
      data: Buffer.from('image'),
      headers: { 'content-type': 'image/png' },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('does not emit wildcard credentialed CORS headers manually', async () => {
    const controller = new TSDBImageProxyController();
    const reply = createReplyMock();
    const encodedUrl = Buffer.from(
      'https://r2.thesportsdb.com/images/media/league/badge.png',
    ).toString('base64');

    await controller.getTheSportsDbImage(encodedUrl, reply.reply);

    expect(reply.header).not.toHaveBeenCalledWith(
      'Access-Control-Allow-Origin',
      '*',
    );
    expect(reply.header).not.toHaveBeenCalledWith(
      'Access-Control-Allow-Credentials',
      'true',
    );
    expect(reply.header).toHaveBeenCalledWith(
      'Cross-Origin-Resource-Policy',
      'cross-origin',
    );
  });
});

function createReplyMock() {
  const reply = {
    header: jest.fn(),
    send: jest.fn(),
  };

  reply.header.mockReturnValue(reply);

  return { reply: reply as never, header: reply.header };
}
