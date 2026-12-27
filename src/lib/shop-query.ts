import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { getOrder, getShop } from "./orders.functions";

export const shopQuery = queryOptions({
  queryKey: ["shop"],
  queryFn: () => getShop(),
  staleTime: 60_000,
});
export type Shop = Awaited<ReturnType<typeof getShop>>;

/** The menu for a page, or null when it cannot be read: the rest of the page still opens. */
export async function loadShop(queryClient: QueryClient): Promise<Shop | null> {
  try {
    return await queryClient.fetchQuery(shopQuery);
  } catch (error) {
    console.error("menu", error);
    return null;
  }
}

export const orderQuery = (key: string) =>
  queryOptions({
    queryKey: ["order", key],
    queryFn: () => getOrder({ data: { key } }),
    refetchInterval: ({ state }) =>
      state.data && ["done", "cancelled"].includes(state.data.status) ? false : 15_000,
  });
export type CustomerOrder = NonNullable<Awaited<ReturnType<typeof getOrder>>>;
