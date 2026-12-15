import baseService from './base_service';
import EndShipper from '../models/end_shipper';
import type EasyPostClient from '../easypost';
import { buildPath } from '../utils/url_path';

type EndShipperCreateParameters = Record<string, unknown> & {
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
};
type EndShipperListResponse = { end_shippers: EndShipper[]; has_more: boolean };

export default (easypostClient: EasyPostClient) =>
  /**
   * The EndShipperService class provides methods for interacting with EasyPost {@link EndShipper} objects.
   * @param {EasyPostClient} easypostClient - The pre-configured EasyPostClient instance to use for API requests with this service.
   */
  class EndShipperService extends baseService(easypostClient) {
    /**
     * Create an {@link EndShipper end shipper}.
     * See {@link https://docs.easypost.com/docs/endshippers#create-an-endshipper EasyPost API Documentation} for more information.
     * @param {Object} params - Parameters for the end shipper to be created.
     * @returns {EndShipper} - The created end shipper.
     */
    static async create(params: EndShipperCreateParameters): Promise<EndShipper> {
      const url = 'end_shippers';
      const wrappedParams = { address: params };

      return this._create(url, wrappedParams);
    }

    /**
     * Update an {@link EndShipper end shipper}.
     * See {@link https://docs.easypost.com/docs/endshippers#update-an-endshipper EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the end shipper to update.
     * @param {Object} params - Parameters for the end shipper to be updated.
     * @returns {EndShipper} - The updated end shipper.
     */
    static async update(id: string, params: EndShipperCreateParameters): Promise<EndShipper> {
      const url = buildPath`end_shippers/${id}`;
      const wrappedParams = { address: params };

      try {
        const response = await easypostClient._put(url, wrappedParams);

        return this._convertToEasyPostObject(response.body, wrappedParams);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve an {@link EndShipper end shipper} by its ID.
     * See {@link https://docs.easypost.com/docs/endshippers#retrieve-an-endshipper EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the end shipper to retrieve.
     * @returns {EndShipper} - The retrieved end shipper.
     */
    static async retrieve(id: string): Promise<EndShipper> {
      const url = buildPath`end_shippers/${id}`;

      return this._retrieve(url);
    }

    /**
     * Retrieve all {@link EndShipper end shippers} associated with the current authenticated user.
     * See {@link https://docs.easypost.com/docs/endshippers#retrieve-all-endshippers EasyPost API Documentation} for more information.
     * @param {Object} [params] - Parameters to filter the list of end shippers.
     * @returns {Object} - An object containing a list of {@link EndShipper end shippers} and pagination information.
     */
    static async all(params: Record<string, unknown> = {}): Promise<EndShipperListResponse> {
      const url = 'end_shippers';

      return this._all(url, params);
    }
  };
