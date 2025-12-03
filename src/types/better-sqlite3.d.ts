declare module 'better-sqlite3' {
  interface Database {
    prepare(sql: string): Statement;
    transaction<T>(fn: (...args: any[]) => T): (...args: any[]) => T;
    exec(sql: string): this;
    pragma(pragma: string, options?: any): any;
    close(): this;
  }

  interface Statement {
    run(...params: any[]): RunResult;
    get(...params: any[]): any;
    all(...params: any[]): any[];
    pluck(toggle?: boolean): this;
  }

  interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  interface Options {
    readonly?: boolean;
    fileMustExist?: boolean;
    timeout?: number;
    verbose?: (message?: any, ...additionalArgs: any[]) => void;
    nativeBinding?: string;
  }

  interface DatabaseConstructor {
    new (filename: string, options?: Options): Database;
    (filename: string, options?: Options): Database;
    prototype: Database;
  }

  const Database: DatabaseConstructor;
  export = Database;
}
