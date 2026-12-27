export interface MediaType {
  /** IANA has the type in its registry. If not, only mime-db lists it. */
  readonly registered: boolean
  /** IANA marks the type as obsolete or deprecated */
  readonly obsolete: boolean
  /** The type to use in place of an obsolete one, when IANA names one */
  readonly replacedBy: string | undefined
}

/** Every known MIME type, in lower case, with its status */
export const mediaTypes: ReadonlyMap<string, MediaType>
