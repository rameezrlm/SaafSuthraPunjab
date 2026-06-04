import { sleep } from '../../utils/sleep.js';
import { mockSmartBins } from './data.js';

export const mockSmartBinsService = {
  async list() {
    await sleep(520);
    return mockSmartBins;
  },
  async getById(id) {
    await sleep(420);
    return mockSmartBins.find((b) => b.id === id) || null;
  },
};

