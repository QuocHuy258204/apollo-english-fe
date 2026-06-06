import { transform, isEqual, isObject } from "lodash";

/**
 * Find differences between two objects
 * @param object The new object (form values)
 * @param base The base object (original record)
 * @returns An object containing only the changed fields
 */
export const getDifference = (object: any, base: any) => {
  return transform(object, (result: any, value: any, key: string) => {
    if (!isEqual(value, base[key])) {
      result[key] = isObject(value) && isObject(base[key]) ? getDifference(value, base[key]) : value;
    }
  });
};
