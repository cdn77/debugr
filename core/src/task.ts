import type { PluginTaskContext } from './types';

export class Task {
  public readonly id: string;

  private readonly pluginData: Map<string, Record<string, any>> = new Map();
  private readonly children: Task[] = [];

  constructor(
    readonly parent?: Task,
    readonly subtaskId?: number,
  ) {
    this.id = parent?.id ?? crypto.randomUUID();
  }

  addChild(): Task {
    const task = new Task(this, this.children.length);
    this.children.push(task);
    return task;
  }

  get path(): number[] {
    return this.parent ? [...this.parent.path, this.subtaskId!] : [];
  }

  get fullId(): string {
    return this.parent ? `${this.parent.fullId}.${this.subtaskId}` : this.id;
  }

  getPluginContext(plugin: string): PluginTaskContext<any> {
    // oxlint-disable-next-line typescript/no-this-alias
    const self = this;

    return {
      id: this.id,
      get path() {
        return self.path;
      },
      get fullId() {
        return self.fullId;
      },
      get data() {
        if (!self.pluginData.has(plugin)) {
          throw new Error(`Plugin '${plugin}' did not properly initialize task context`);
        }

        return self.pluginData.get(plugin)!;
      },
      set data(data: Record<string, any>) {
        self.pluginData.set(plugin, data);
      },
      get parent() {
        return self.parent?.getPluginContext(plugin);
      },
    };
  }
}
