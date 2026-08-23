import axios from 'axios';
import { ImageUrlProxyController } from './imageUrlProxy.controller';

jest.mock('axios');

describe('ImageUrlProxyController CORS headers', () => {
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

  it('does not emit wildcard CORS origin manually', async () => {
    const controller = new ImageUrlProxyController();
    const reply = createReplyMock();
    const encodedUrl = encodeURIComponent(
      Buffer.from(
        'https://media.api-sports.io/football/leagues/71.png',
      ).toString('base64'),
    );

    await controller.getImage(encodedUrl, reply.reply);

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
