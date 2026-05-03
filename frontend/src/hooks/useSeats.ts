import { useQuery } from "@tanstack/react-query";
import { fetchSeats } from "@/services/seats";

export function useSeats() {
  return useQuery({
    queryKey: ["seats"],
    queryFn: fetchSeats,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
