import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from '../types/errors';

export interface CollectionProps {
  id: string;
  name: string;
  icon: string;
  color?: string;
  createdAt: number;
  updatedAt: number;
}

export class Collection {
  private constructor(private props: CollectionProps) {}

  static create(props: Omit<CollectionProps, 'id' | 'createdAt' | 'updatedAt'>): Collection {
    if (!props.name || props.name.length < 1) {
      throw new ValidationError('Collection name is required');
    }

    return new Collection({
      ...props,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  static reconstitute(props: CollectionProps): Collection {
    return new Collection(props);
  }

  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get icon(): string { return this.props.icon; }
  get color(): string | undefined { return this.props.color; }
  get createdAt(): number { return this.props.createdAt; }
  get updatedAt(): number { return this.props.updatedAt; }

  update(props: Partial<Pick<CollectionProps, 'name' | 'icon' | 'color'>>): void {
    if (props.name !== undefined && props.name.length < 1) {
      throw new ValidationError('Collection name is required');
    }

    this.props = {
      ...this.props,
      ...props,
      updatedAt: Date.now(),
    };
  }
}
