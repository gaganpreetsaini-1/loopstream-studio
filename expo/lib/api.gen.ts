// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface CreateDestinationInput {
  platform: "youtube" | "custom";
  label: string;
  serverUrl: string;
  streamKey: string;
}
export interface CreateDestinationOutput {
  id: string;
  platform: "youtube" | "custom" | "__unknown__";
  label: string;
  serverUrl: string;
  hasStreamKey: boolean;
  createdAt: string;
}
export function createDestination(input: CreateDestinationInput): Promise<CreateDestinationOutput> {
  return api.post<CreateDestinationOutput>(`/api/public/destinations`, input).then((data) => _knownEnums(data, {"props":{"platform":{"enum":["youtube","custom"]}}}) as CreateDestinationOutput);
}

export interface CreateVideoInput {
  title: string;
  storagePath: string;
  mimeType: "video/mp4" | "video/quicktime" | "video/webm";
  durationSeconds: number | null;
}
export interface CreateVideoOutput {
  id: string;
  title: string;
  sizeBytes: number;
  durationSeconds: number | null;
  createdAt: string;
}
export function createVideo(input: CreateVideoInput): Promise<CreateVideoOutput> {
  return api.post<CreateVideoOutput>(`/api/public/videos`, input);
}

export interface CreateVideoUploadInput {
  mimeType: "video/mp4" | "video/quicktime" | "video/webm";
  sizeBytes: number;
}
export interface CreateVideoUploadOutput {
  uploadUrl: string;
  storagePath: string;
}
export function createVideoUpload(input: CreateVideoUploadInput): Promise<CreateVideoUploadOutput> {
  return api.post<CreateVideoUploadOutput>(`/api/public/videos/upload`, input);
}

export interface DeleteAccountOutput {
  ok: true | "__unknown__";
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteAccountOutput);
}

export interface DeleteDestinationInput {
  id: string;
}
export interface DeleteDestinationOutput {
  ok: true | "__unknown__";
}
export function deleteDestination(input: DeleteDestinationInput): Promise<DeleteDestinationOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteDestinationOutput>(`/api/public/destinations/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteDestinationOutput);
}

export interface DeleteVideoInput {
  id: string;
}
export interface DeleteVideoOutput {
  ok: true | "__unknown__";
}
export function deleteVideo(input: DeleteVideoInput): Promise<DeleteVideoOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteVideoOutput>(`/api/public/videos/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as DeleteVideoOutput);
}

export interface GetStreamSetupOutput {
  videoId: string | null;
  destinationId: string | null;
}
export function getStreamSetup(): Promise<GetStreamSetupOutput> {
  return api.get<GetStreamSetupOutput>(`/api/public/stream-setup`);
}

export interface ListDestinationsOutput {
  destinations: {
    id: string;
    platform: "youtube" | "custom" | "__unknown__";
    label: string;
    serverUrl: string;
    hasStreamKey: boolean;
    createdAt: string;
  }[];
}
export function listDestinations(): Promise<ListDestinationsOutput> {
  return api.get<ListDestinationsOutput>(`/api/public/destinations`).then((data) => _knownEnums(data, {"props":{"destinations":{"items":{"props":{"platform":{"enum":["youtube","custom"]}}}}}}) as ListDestinationsOutput);
}

export interface ListVideosOutput {
  videos: {
    id: string;
    title: string;
    sizeBytes: number;
    durationSeconds: number | null;
    createdAt: string;
  }[];
}
export function listVideos(): Promise<ListVideosOutput> {
  return api.get<ListVideosOutput>(`/api/public/videos`);
}

export interface SaveStreamSetupInput {
  videoId: string | null;
  destinationId: string | null;
}
export interface SaveStreamSetupOutput {
  videoId: string | null;
  destinationId: string | null;
}
export function saveStreamSetup(input: SaveStreamSetupInput): Promise<SaveStreamSetupOutput> {
  return api.put<SaveStreamSetupOutput>(`/api/public/stream-setup`, input);
}

export interface UpdateDestinationInput {
  id: string;
  label?: string;
  serverUrl?: string;
  streamKey?: string;
}
export interface UpdateDestinationOutput {
  id: string;
  platform: "youtube" | "custom" | "__unknown__";
  label: string;
  serverUrl: string;
  hasStreamKey: boolean;
  createdAt: string;
}
export function updateDestination(input: UpdateDestinationInput): Promise<UpdateDestinationOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateDestinationOutput>(`/api/public/destinations/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"platform":{"enum":["youtube","custom"]}}}) as UpdateDestinationOutput);
}
