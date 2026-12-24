import { expect } from 'vitest';

import EasyPostClient from '../../src/easypost';
import EndOfPaginationError from '../../src/errors/general/end_of_pagination_error';
import InvalidParameterError from '../../src/errors/general/invalid_parameter_error';
import { buildPath, encodePathSegment } from '../../src/utils/url_path';

/* eslint-disable func-names */
describe('URL path parameters', function () {
  let requests: string[];
  let client: EasyPostClient;

  beforeEach(function () {
    requests = [];
    const httpClient = async (url: any, init: any) => {
      requests.push(`${init.method} ${url}`);
      return new Response('{"object":"Shipment","id":"shp_123"}', {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    };
    client = new EasyPostClient('EZTK_dummy', { httpClient: httpClient as any });
  });

  it('encodes every interpolated value as one segment', function () {
    expect(buildPath`shipments/${'shp_123'}/buy`).to.equal('shipments/shp_123/buy');
    expect(buildPath`shipments/${'../api_keys'}`).to.equal('shipments/..%2Fapi_keys');
    expect(buildPath`shipments/${'a?b#c\\d%2e'}`).to.equal('shipments/a%3Fb%23c%5Cd%252e');
    expect(buildPath`fedex_registrations/${123456}/pin`).to.equal('fedex_registrations/123456/pin');
  });

  it('rejects missing, empty, dot-segment and unencodable values', function () {
    [undefined, null, '', '.', '..', '\ud800'].forEach((value) => {
      expect(() => encodePathSegment(value)).to.throw(InvalidParameterError);
    });
  });

  it('keeps a traversal id inside the intended collection', async function () {
    await client.Shipment.retrieve('../api_keys');
    await client.Webhook.delete('../api_keys/ak_123');
    await client.Address.retrieve('../../users/usr_1');
    await client.Shipment.retrieve('%2e%2e/api_keys');

    expect(requests).to.deep.equal([
      'GET https://api.easypost.com/v2/shipments/..%2Fapi_keys',
      'DELETE https://api.easypost.com/v2/webhooks/..%2Fapi_keys%2Fak_123',
      'GET https://api.easypost.com/v2/addresses/..%2F..%2Fusers%2Fusr_1',
      'GET https://api.easypost.com/v2/shipments/%252e%252e%2Fapi_keys',
    ]);
  });

  it('does not send a request for a dot-segment id', async function () {
    await expect(client.Webhook.delete('..')).rejects.toThrow(InvalidParameterError);
    expect(requests).to.deep.equal([]);
  });

  it('does not send a request for a missing id', async function () {
    await expect(client.User.delete(undefined as any)).rejects.toThrow(InvalidParameterError);
    await expect(client.Shipment.retrieve(null as any)).rejects.toThrow(InvalidParameterError);
    expect(requests).to.deep.equal([]);
  });

  it('requires a report type and leaves the caller params unchanged', async function () {
    await expect(client.Report.all({} as any)).rejects.toThrow(InvalidParameterError);
    expect(requests).to.deep.equal([]);

    const params = { type: 'shipment', page_size: 5 };
    await client.Report.all(params);
    await client.Report.all(params);

    const expected = 'GET https://api.easypost.com/v2/reports/shipment?page_size=5';
    expect(requests).to.deep.equal([expected, expected]);
    expect(params).to.deep.equal({ type: 'shipment', page_size: 5 });
  });

  it('ends report pagination on an empty page instead of rejecting the path', async function () {
    const emptyPage = { reports: [], has_more: false };

    await expect(client.Report.getNextPage(emptyPage)).rejects.toThrow(EndOfPaginationError);
    expect(requests).to.deep.equal([]);
  });

  it('only routes paths that start with beta/ to the beta API', async function () {
    await client.Shipment.retrieve('beta');
    expect(requests).to.deep.equal(['GET https://api.easypost.com/v2/shipments/beta']);
  });
});
