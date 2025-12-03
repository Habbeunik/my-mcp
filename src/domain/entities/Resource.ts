import { v4 as uuidv4 } from 'uuid';
import { ResourceURI } from '../value-objects/ResourceURI';
import { ResourceContent } from '../value-objects/ResourceContent';
import { ValidationError } from '../types/errors';

export interface ResourceProps {
  id: string;
  name: string;
  description?: string;
  collectionId: string;
  type: 'file' | 'text' | 'url';
  uri: ResourceURI;
  content: ResourceContent;
  metadata: ResourceMetadata;
  createdAt: number;
  updatedAt: number;
}

export interface ResourceMetadata {
  size?: number;
  originalPath?: string;
  sourceURL?: string;
  fileExtension?: string;
  wordCount?: number;
}

export class Resource {
  private constructor(private props: ResourceProps) {}

  static create(props: Omit<ResourceProps, 'id' | 'createdAt' | 'updatedAt'>): Resource {
    if (!props.name || props.name.length < 3) {
      throw new ValidationError('Name must be at least 3 characters');
    }

    return new Resource({
      ...props,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  static reconstitute(props: ResourceProps): Resource {
    return new Resource(props);
  }

  get id(): string { return this.props.id; }
  get name(): string { return this.props.name; }
  get description(): string | undefined { return this.props.description; }
  get collectionId(): string { return this.props.collectionId; }
  get type(): 'file' | 'text' | 'url' { return this.props.type; }
  get uri(): ResourceURI { return this.props.uri; }
  get content(): ResourceContent { return this.props.content; }
  get metadata(): ResourceMetadata { return this.props.metadata; }
  get createdAt(): number { return this.props.createdAt; }
  get updatedAt(): number { return this.props.updatedAt; }

  update(props: Partial<Pick<ResourceProps, 'name' | 'description' | 'collectionId'>>): void {
    if (props.name !== undefined && props.name.length < 3) {
      throw new ValidationError('Name must be at least 3 characters');
    }

    this.props = {
      ...this.props,
      ...props,
      updatedAt: Date.now(),
    };
  }
}
