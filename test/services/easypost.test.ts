import { expect } from 'vitest';

import EasyPostClient from '../../src/easypost';
import MissingParameterError from '../../src/errors/general/missing_parameter_error';
import type AddressServiceFactory from '../../src/services/address_service';
import Fixture from '../helpers/fixture';
import * as setupPolly from '../helpers/setup_polly';

type AddressTestCreateInput = Parameters<ReturnType<typeof AddressServiceFactory>['create']>[0];

/* eslint-disable func-names */
describe('EasyPost', function () {
  const getPolly = setupPolly.setupPollyTests();
  let client: EasyPostClient;

  beforeAll(function () {
    client = new EasyPostClient(process.env.EASYPOST_TEST_API_KEY);
  });

  beforeEach(function () {
    const { server } = getPolly();
    setupPolly.setupCassette(server);
  });

  it('throws an error when no API key is provided', async function () {
    expect(() => new EasyPostClient()).to.throw(MissingParameterError, 'Missing required parameter: API Key.');
  });

  it('will log the appropriate values when a request and response hooks are provided', async function () {
    let requestConfig: any;
    const requestHook = (response: any) => (requestConfig = response);
    let responseConfig: any;
    const responseHook = (response: any) => (responseConfig = response);

    client.addRequestHook(requestHook);
    client.addResponseHook(responseHook);

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig).to.be.an('object');
    expect(requestConfig.method).to.equal(EasyPostClient.METHODS.POST);
    expect(requestConfig.path).to.equal('https://api.easypost.com/v2/addresses');
    expect(requestConfig.headers).to.be.an('object');
    expect(requestConfig.headers['Content-Type']).to.equal('application/json');
    expect(requestConfig.requestTimestamp).to.be.a('number');
    expect(requestConfig.requestUUID).to.be.a('string');

    expect(responseConfig).to.be.an('object');
    expect(responseConfig.method).to.equal(EasyPostClient.METHODS.POST);
    expect(responseConfig.path).to.equal('https://api.easypost.com/v2/addresses');
    expect(responseConfig.requestTimestamp).to.be.a('number');
    expect(responseConfig.requestUUID).to.be.a('string');
    expect(responseConfig.httpStatus).to.be.a('number');
    expect(responseConfig.responseBody).to.be.an('object');
    expect(responseConfig.responseBody.object).to.equal('Address');
    expect(responseConfig.headers).to.be.an('object');
    expect(responseConfig.headers['content-type']).to.contain('application/json');
    expect(responseConfig.responseTimestamp).to.be.a('number');
    expect(responseConfig.responseTimestamp).to.be.greaterThanOrEqual(responseConfig.requestTimestamp);
  });

  it('will add more than one request and response hook', async function () {
    let requestConfig1: any;
    const requestHook1 = (response: any) => (requestConfig1 = response);
    let requestConfig2: any;
    const requestHook2 = (response: any) => (requestConfig2 = response);
    let responseConfig1: any;
    const responseHook1 = (response: any) => (responseConfig1 = response);
    let responseConfig2: any;
    const responseHook2 = (response: any) => (responseConfig2 = response);

    client.addRequestHook(requestHook1);
    client.addRequestHook(requestHook2);
    client.addResponseHook(responseHook1);
    client.addResponseHook(responseHook2);

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig1).to.be.an('object');
    expect(requestConfig2).to.be.an('object');
    expect(responseConfig1).to.be.an('object');
    expect(responseConfig2).to.be.an('object');
  });

  it('will unsubscribe from requests and responses', async function () {
    let requestConfig: any;
    const requestHook = (response: any) => (requestConfig = response);
    let responseConfig: any;
    const responseHook = (response: any) => (responseConfig = response);

    client.addRequestHook(requestHook);
    client.addResponseHook(responseHook);

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig).to.be.an('object');
    expect(responseConfig).to.be.an('object');

    client.removeRequestHook(requestHook);
    client.removeResponseHook(responseHook);

    requestConfig = null;
    responseConfig = null;

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig).to.be.null;
    expect(responseConfig).to.be.null;
  });

  it('will clear all request and response hooks', async function () {
    let requestConfig1: any;
    const requestHook1 = (response: any) => (requestConfig1 = response);
    let requestConfig2: any;
    const requestHook2 = (response: any) => (requestConfig2 = response);
    let responseConfig1: any;
    const responseHook1 = (response: any) => (responseConfig1 = response);
    let responseConfig2: any;
    const responseHook2 = (response: any) => (responseConfig2 = response);

    client.addRequestHook(requestHook1);
    client.addRequestHook(requestHook2);
    client.addResponseHook(responseHook1);
    client.addResponseHook(responseHook2);

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig1).to.be.an('object');
    expect(requestConfig2).to.be.an('object');
    expect(responseConfig1).to.be.an('object');
    expect(responseConfig2).to.be.an('object');

    client.clearRequestHooks();
    client.clearResponseHooks();

    requestConfig1 = null;
    requestConfig2 = null;
    responseConfig1 = null;
    responseConfig2 = null;

    await client.Address.create(Fixture.caAddress1() as AddressTestCreateInput);

    expect(requestConfig1).to.be.null;
    expect(requestConfig2).to.be.null;
    expect(responseConfig1).to.be.null;
    expect(responseConfig2).to.be.null;
  });

  it('makes an API call using the generic makeApiCall method', async function () {
    const response = (await client.makeApiCall('get', '/addresses', {
      page_size: 1,
    })) as { addresses: Array<{ object: string }> };

    expect(response.addresses.length).to.equal(1);
    expect(response.addresses[0].object).to.equal('Address');
  });

  describe('query parameters', function () {
    const trackersPage = { trackers: [{ id: 'trk_1' }], has_more: true };

    const buildClient = (options = {}) => {
      const urls: string[] = [];
      const mockClient = new EasyPostClient('123', {
        ...options,
        httpClient: async (url) => {
          urls.push(String(url));
          return new Response(JSON.stringify(trackersPage));
        },
      });

      return { mockClient, urls };
    };

    it('omits undefined values', async function () {
      const { mockClient, urls } = buildClient();

      await mockClient.Tracker.all({ tracking_code: undefined, carrier: 'USPS' });

      expect(urls).to.deep.equal(['https://api.easypost.com/v2/trackers?carrier=USPS']);
    });

    it('does not send page_size in getNextPage when none was given', async function () {
      const { mockClient, urls } = buildClient();

      const trackers = await mockClient.Tracker.all();
      await mockClient.Tracker.getNextPage(trackers);

      expect(urls[1]).to.equal('https://api.easypost.com/v2/trackers?before_id=trk_1');
    });

    it('sends dates in ISO 8601 format', async function () {
      const { mockClient, urls } = buildClient();

      await mockClient.Tracker.all({ start_datetime: new Date(0) });

      expect(new URL(urls[0]).searchParams.get('start_datetime')).to.equal('1970-01-01T00:00:00.000Z');
    });

    it('sends each parameter once when using requestMiddleware', async function () {
      const { mockClient, urls } = buildClient({ requestMiddleware: (request: any) => request });

      await mockClient.Tracker.all({ page_size: 5, carrier: undefined });

      expect(urls).to.deep.equal(['https://api.easypost.com/v2/trackers?page_size=5']);
    });
  });
});
