import { dataSource } from '../config/env';
import { mockServices } from '../../mocks/services';
import { apiServices } from './api-services';
export const services = dataSource === 'api' ? apiServices : mockServices;
