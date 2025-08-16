import { ICache, IMemory, ITickerParsed } from 'src/interfaces';

export class Cache implements ICache {
  MEMORY: IMemory = {
    current: null,
    previous: null,
  };
  constructor() {
    this.MEMORY = {
      current: null,
      previous: null,
    };
  }

  async get(key: string): Promise<IMemory> {
    return this.MEMORY[key];
  }
  async set(key: string, value) {
    this.MEMORY[key] = value;
  }

  async search(pattern) {
    if (!pattern) {
      return {
        ...this.MEMORY,
      };
    }
  }
}
