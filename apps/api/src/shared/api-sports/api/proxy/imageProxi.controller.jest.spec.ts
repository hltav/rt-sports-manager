import axios from 'axios';
import { ImageProxyController } from './imageProxi.controller';

jest.mock('axios');

describe('ImageProxyController CORS headers', () => {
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
    const controller = new ImageProxyController();
    const reply = createReplyMock();
    const encodedUrl = Buffer.from(
      'https://media.api-sports.io/football/leagues/71.png',
    ).toString('base64');

    await controller.getLeagueLogo(encodedUrl, reply.reply);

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
