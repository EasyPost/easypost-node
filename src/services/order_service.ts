import type EasyPostClient from '../easypost';
import Address from '../models/address';
import Order from '../models/order';
import Rate from '../models/rate';
import Shipment from '../models/shipment';
import baseService from './base_service';
import { buildPath } from '../utils/url_path';

type OrderCreateParameters = {
  reference?: string | null;
  to_address?: Address | string | null;
  from_address?: Address | string | null;
  shipments?: Array<Shipment | string> | null;
  carrier_accounts?: string[] | null;
};
type OrderRatesResponse = { rates: Rate[] };

export default (easypostClient: EasyPostClient) =>
  /**
   * The OrderService class provides methods for interacting with EasyPost {@link Order} objects.
   * @param {EasyPostClient} easypostClient - The pre-configured EasyPostClient instance to use for API requests with this service.
   */
  class OrderService extends baseService(easypostClient) {
    /**
     * Create an {@link Order order}.
     * See {@link https://docs.easypost.com/docs/orders#create-an-order EasyPost API Documentation} for more information.
     * @param {Object} params - The parameters to create an order with.
     * @returns {Order} - The created order.
     */
    static async create(params: OrderCreateParameters): Promise<Order> {
      const url = 'orders';

      const wrappedParams = {
        order: params,
      };

      return this._create(url, wrappedParams);
    }

    /**
     * Purchase an {@link Order order}.
     * See {@link https://docs.easypost.com/docs/orders#buy-an-order EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the order to buy.
     * @param {string} carrier - The carrier to use for the order purchase.
     * @param {string} service - The service to use for the order purchase.
     * @returns {Order} - The purchased order.
     */
    static async buy(id: string, carrier: string, service: string): Promise<Order> {
      const url = buildPath`orders/${id}/buy`;
      const wrappedParams = { carrier, service };
      try {
        const response = await easypostClient._post(url, wrappedParams);

        return this._convertToEasyPostObject(response.body, wrappedParams);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Get updated rates for an {@link Order order}.
     * See {@link https://docs.easypost.com/docs/orders EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the order to get rates for.
     * @returns {Order} - The order with rates.
     */
    static async getRates(id: string): Promise<OrderRatesResponse> {
      const url = buildPath`orders/${id}/rates`;

      try {
        const response = await easypostClient._get(url);

        return this._convertToEasyPostObject(response.body);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve an {@link Order order} by its ID.
     * See {@link https://docs.easypost.com/docs/orders#retrieve-an-order EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the order to retrieve.
     * @returns {Order} - The retrieved order.
     */
    static async retrieve(id: string): Promise<Order> {
      const url = buildPath`orders/${id}`;

      return this._retrieve(url);
    }
  };
