import type EasyPostClient from '../easypost';
import Address from '../models/address';
import baseService from './base_service';

export type AddressCreateParameters = Record<string, unknown> & {
  name?: string | null;
  company?: string | null;
  street1?: string | null;
  street2?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  residential?: boolean | null;
  federal_tax_id?: string | null;
  state_tax_id?: string | null;
  verify?: boolean | string | Array<boolean | string> | null;
  verify_strict?: boolean | string | Array<boolean | string> | null;
  verify_carrier?: string | null;
};

type PaginationCollection = Record<string, unknown>;
type AddressCollection = { addresses: Address[]; has_more: boolean };

export default (easypostClient: EasyPostClient) =>
  /**
   * The AddressService class provides methods for interacting with EasyPost {@link Address} objects.
   * @param {EasyPostClient} easypostClient - The pre-configured EasyPostClient instance to use for API requests with this service.
   */
  class AddressService extends baseService(easypostClient) {
    /**
     * Create an {@link Address address}.
     * See {@link https://docs.easypost.com/docs/addresses#create-an-address EasyPost API Documentation} for more information.
     * @param {Object} params - Parameters for the address to be created.
     * @returns {Address} - The created address.
     */
    static async create(params: AddressCreateParameters): Promise<Address> {
      const url = 'addresses';

      const addressParams: Record<string, unknown> = { ...params };

      const wrappedParams: Record<string, unknown> = {};

      if (addressParams.verify) {
        wrappedParams.verify = addressParams.verify;
        delete addressParams.verify;
      }

      if (addressParams.verify_strict) {
        wrappedParams.verify_strict = addressParams.verify_strict;
        delete addressParams.verify_strict;
      }

      if (addressParams.verify_carrier) {
        wrappedParams.verify_carrier = addressParams.verify_carrier;
        delete addressParams.verify_carrier;
      }

      wrappedParams['address'] = addressParams;

      return this._create(url, wrappedParams);
    }

    /**
     * Create and verify an {@link Address address} in a single request.
     * See {@link https://docs.easypost.com/docs/addresses#verify-an-address EasyPost API Documentation} for more information.
     * @param {Object} params - Parameters for the address to be created.
     * @returns {Address} - The created and verified address.
     */
    static async createAndVerify(params: AddressCreateParameters): Promise<Address> {
      const url = `addresses/create_and_verify`;

      const addressParams: Record<string, unknown> = { ...params };

      const wrappedParams: Record<string, unknown> = {};

      if (addressParams.verify_carrier) {
        wrappedParams.verify_carrier = addressParams.verify_carrier;
        delete addressParams.verify_carrier;
      }

      wrappedParams['address'] = addressParams;

      try {
        const response = await easypostClient._post(url, wrappedParams);

        return this._convertToEasyPostObject(response.body.address, wrappedParams);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve all {@link Address addresses} associated with the current authenticated user.
     * See {@link https://docs.easypost.com/docs/addresses#retrieve-all-addresses EasyPost API Documentation} for more information.
     * @param {Object} [params] - Parameters to filter the list of addresses.
     * @returns {Object} - An object containing a list of {@link Address addresses} and pagination information.
     */
    static async all(params: Record<string, unknown> = {}): Promise<AddressCollection> {
      const url = 'addresses';

      return this._all(url, params);
    }

    /**
     * Retrieve the next page of Address collection.
     * @param {Object} addresses An object containing a list of {@link Address addresses} and pagination information.
     * @param {Number} pageSize The number of records to return on each page
     * @returns {EasyPostObject|Promise<never>} The retrieved {@link EasyPostObject}-based class instance, or a `Promise` that rejects with an error.
     */
    static async getNextPage(addresses: PaginationCollection, pageSize?: number): Promise<AddressCollection> {
      const url = 'addresses';
      return this._getNextPage(url, 'addresses', addresses, pageSize);
    }

    /**
     * Retrieve an {@link Address address} by its ID.
     * See {@link https://docs.easypost.com/docs/addresses#retrieve-an-address EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the address to retrieve.
     * @returns {Address} - The retrieved address.
     */
    static async retrieve(id: string): Promise<Address> {
      const url = `addresses/${id}`;

      return this._retrieve(url);
    }

    /**
     * Verify an {@link Address address} by its ID.
     * See {@link https://docs.easypost.com/docs/addresses#verify-an-address EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the address to verify.
     * @returns {Address} - The verified address.
     */
    static async verifyAddress(id: string): Promise<Address> {
      try {
        const url = `addresses/${id}/verify`;
        const response = await easypostClient._get(url);

        return this._convertToEasyPostObject(response.body.address, {});
      } catch (e) {
        return Promise.reject(e);
      }
    }
  };
