import EndOfPaginationError from '../errors/general/end_of_pagination_error';
import Brand from '../models/brand';
import User from '../models/user';
import baseService from './base_service';
import type EasyPostClient from '../easypost';
import { buildPath } from '../utils/url_path';

type UserCreateParameters = Record<string, unknown> & {
  reference?: string | null;
  parent_id?: string | null;
  name?: string | null;
  email?: string | null;
  phone_number?: string | null;
  balance?: string | null;
  price_per_shipment?: string | null;
  recharge_amount?: string | null;
  secondary_recharge_amount?: string | null;
  recharge_threshold?: string | null;
  cc_fee_rate?: string | null;
  insurance_fee_rate?: string | null;
  insurance_fee_minimum?: string | null;
  children?: Record<string, unknown>[] | null;
};
type BrandParams = Record<string, unknown>;
type UserChildrenListResponse = { children: User[]; has_more: boolean };
type UserCollection = Record<string, unknown> & {
  has_more?: boolean;
  _params?: Record<string, unknown>;
};

export default (easypostClient: EasyPostClient) =>
  /**
   * The UserService class provides methods for interacting with EasyPost {@link User} objects.
   * @param {EasyPostClient} easypostClient - The pre-configured EasyPostClient instance to use for API requests with this service.
   */
  class UserService extends baseService(easypostClient) {
    /**
     * Create a {@link User child user}.
     * See {@link https://docs.easypost.com/docs/users/child-users#create-a-child-user EasyPost API Documentation} for more information.
     * @param {Object} params - The parameters to create a child user with.
     * @returns {User} - The created child user.
     */
    static async create(params: UserCreateParameters): Promise<User> {
      const url = 'users';

      const wrappedParams = {
        user: params,
      };

      return this._create(url, wrappedParams);
    }

    /**
     * Update a {@link User user}.
     * See {@link https://docs.easypost.com/docs/users#update-a-user EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the user to update (either the current authenticated user or a child user).
     * @param {Object} params - The parameters to update the user with.
     * @returns {User} - The updated user.
     */
    static async update(id: string, params: UserCreateParameters): Promise<User> {
      const url = buildPath`users/${id}`;
      const wrappedParams = {
        user: params,
      };

      try {
        const response = await easypostClient._patch(url, wrappedParams);

        return this._convertToEasyPostObject(response.body, wrappedParams);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve a {@link User child user}.
     * See {@link https://docs.easypost.com/docs/users#retrieve-a-user EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the child user to retrieve.
     * @returns {User} - The retrieved child user.
     */
    static async retrieve(id: string): Promise<User> {
      const url = buildPath`users/${id}`;

      try {
        const response = await easypostClient._get(url);

        return this._convertToEasyPostObject(response.body);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve the {@link User current authenticated user}.
     * See {@link https://docs.easypost.com/docs/users#retrieve-a-user EasyPost API Documentation} for more information.
     * @returns {User} - The retrieved user.
     */
    static async retrieveMe(): Promise<User> {
      const url = 'users';

      try {
        const response = await easypostClient._get(url);

        return this._convertToEasyPostObject(response.body);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Delete a {@link User child user}.
     * See {@link https://docs.easypost.com/docs/users/child-users#delete-a-child-user EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the child user to delete.
     * @returns {Promise|Promise<never>} - A promise that resolves when the child user is deleted successfully.
     */
    static async delete(id: string): Promise<void> {
      const url = buildPath`users/${id}`;

      try {
        await easypostClient._delete(url);

        return Promise.resolve();
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Update the brand of a {@link User user}.
     * See {@link https://docs.easypost.com/docs/users/brand#update-a-brand EasyPost API Documentation} for more information.
     * @param {string} id - The ID of the user to update the brand of.
     * @param {Object} params - The parameters to update the brand with.
     * @returns {Brand} - The updated brand.
     */
    static async updateBrand(id: string, params: BrandParams): Promise<Brand> {
      const url = buildPath`users/${id}/brand`;
      const wrappedParams = { brand: params };

      try {
        const response = await easypostClient._patch(url, wrappedParams);

        return this._convertToEasyPostObject(response.body, wrappedParams);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve a paginated list of children user {@link User user}.
     * See {@link https://docs.easypost.com/docs/users/child-users#retrieve-all-child-users EasyPost API Documentation} for more information.
     * @param {Object} params - Parameters to filter the list of children users.
     * @returns {Object} - An object containing a list of {@link Children User} and pagination information.
     */
    static async allChildren(params: Record<string, unknown>): Promise<UserChildrenListResponse> {
      const url = 'users/children';

      try {
        const response = await easypostClient._get(url, params);

        return this._convertToEasyPostObject(response.body, params);
      } catch (e) {
        return Promise.reject(e);
      }
    }

    /**
     * Retrieve the next page of children collection.
     * @param {Object} children An object containing a list of {@link Children children} and pagination information.
     * @param {Number} pageSize The number of records to return on each page
     * @returns {EasyPostObject|Promise<never>} The retrieved {@link EasyPostObject}-based class instance, or a `Promise` that rejects with an error.
     */
    static async getNextPage(
      children: UserCollection,
      pageSize: number | null = null,
    ): Promise<UserChildrenListResponse> {
      const url = 'users/children';
      return this._getNextPage(url, 'children', children, pageSize);
    }

    static async _getNextPage(
      url: string,
      key: string,
      collection: UserCollection,
      pageSize: number | null = null,
    ): Promise<UserChildrenListResponse> {
      const collectionArray = collection[key] as Array<Record<string, unknown>> | undefined;
      if (collectionArray == undefined || collectionArray.length == 0 || !collection.has_more) {
        throw new EndOfPaginationError();
      }

      const firstObjectParams = (collectionArray[0]?._params as Record<string, unknown> | undefined) ?? {};
      const defaultParams = collection._params ?? firstObjectParams;

      const params: Record<string, unknown> = {
        ...defaultParams,
        page_size: pageSize ?? defaultParams.page_size,
        after_id: collectionArray[collectionArray.length - 1].id,
      };
      // The API rejects a request with both cursors
      delete params.before_id;

      const response = (await this._all(url, params)) as Record<string, unknown>;
      const responseCollection = response[key] as Array<Record<string, unknown>> | undefined;
      if (response == undefined || responseCollection == undefined || responseCollection.length == 0) {
        throw new EndOfPaginationError();
      }

      return response as UserChildrenListResponse;
    }
  };
