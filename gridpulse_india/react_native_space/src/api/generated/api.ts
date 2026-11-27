// @ts-nocheck
import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  AdminControllerGetAuditLogsParams,
  AdminControllerGetUsersParams,
  AdminUserListResponseDto,
  AllRegionsCurrentDto,
  AuditLogListResponseDto,
  AuthResponseDto,
  CancelResponseDto,
  CarbonControllerGetHistoryParams,
  CompleteResponseDto,
  CreateScheduleDto,
  CreateVehicleDto,
  CronRunResponseDto,
  DashboardControllerGetSessionsParams,
  DashboardControllerGetTimelineParams,
  ForecastResponseDto,
  GenerationMixResponseDto,
  HealthResponseDto,
  HeatmapControllerGetHeatmapHistoryParams,
  HeatmapHistoryResponseDto,
  HeatmapResponseDto,
  HistoryResponseDto,
  LoginDto,
  LogoutDto,
  LogoutResponseDto,
  MeResponseDto,
  NotificationCronResponseDto,
  PushTokenResponseDto,
  RefreshDto,
  RegionCurrentDetailDto,
  RegisterPushTokenDto,
  RetrainResponseDto,
  SavingsSummaryDto,
  ScheduleListResponseDto,
  ScheduleResponseDto,
  SchedulesControllerListParams,
  SessionListResponseDto,
  SignupDto,
  TimelineResponseDto,
  ToggleActiveResponseDto,
  TokenResponseDto,
  UpdateVehicleDto,
  VehicleDeleteResponseDto,
  VehicleListResponseDto,
  VehicleResponseDto
} from './schemas';

import { customFetch } from '../customFetch';
import type { ErrorType , BodyType } from '../customFetch';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



export const getAuthControllerSignupUrl = () => {




  return `/api/signup`
}

export const authControllerSignup = async (signupDto: SignupDto, options?: RequestInit): Promise<AuthResponseDto> => {

  return customFetch<AuthResponseDto>(getAuthControllerSignupUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(signupDto)
  }
);}




export const getAuthControllerSignupMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerSignup>>, TError,{data: BodyType<SignupDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof authControllerSignup>>, TError,{data: BodyType<SignupDto>}, TContext> => {

const mutationKey = ['authControllerSignup'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authControllerSignup>>, {data: BodyType<SignupDto>}> = (props) => {
          const {data} = props ?? {};

          return  authControllerSignup(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthControllerSignupMutationResult = NonNullable<Awaited<ReturnType<typeof authControllerSignup>>>
    export type AuthControllerSignupMutationBody = BodyType<SignupDto>
    export type AuthControllerSignupMutationError = ErrorType<unknown>

    export const useAuthControllerSignup = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerSignup>>, TError,{data: BodyType<SignupDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authControllerSignup>>,
        TError,
        {data: BodyType<SignupDto>},
        TContext
      > => {
      return useMutation(getAuthControllerSignupMutationOptions(options), queryClient);
    }

export const getAuthControllerLoginUrl = () => {




  return `/api/auth/login`
}

export const authControllerLogin = async (loginDto: LoginDto, options?: RequestInit): Promise<AuthResponseDto> => {

  return customFetch<AuthResponseDto>(getAuthControllerLoginUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(loginDto)
  }
);}




export const getAuthControllerLoginMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerLogin>>, TError,{data: BodyType<LoginDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof authControllerLogin>>, TError,{data: BodyType<LoginDto>}, TContext> => {

const mutationKey = ['authControllerLogin'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authControllerLogin>>, {data: BodyType<LoginDto>}> = (props) => {
          const {data} = props ?? {};

          return  authControllerLogin(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthControllerLoginMutationResult = NonNullable<Awaited<ReturnType<typeof authControllerLogin>>>
    export type AuthControllerLoginMutationBody = BodyType<LoginDto>
    export type AuthControllerLoginMutationError = ErrorType<unknown>

    export const useAuthControllerLogin = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerLogin>>, TError,{data: BodyType<LoginDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authControllerLogin>>,
        TError,
        {data: BodyType<LoginDto>},
        TContext
      > => {
      return useMutation(getAuthControllerLoginMutationOptions(options), queryClient);
    }

export const getAuthControllerRefreshUrl = () => {




  return `/api/auth/refresh`
}

export const authControllerRefresh = async (refreshDto: RefreshDto, options?: RequestInit): Promise<TokenResponseDto> => {

  return customFetch<TokenResponseDto>(getAuthControllerRefreshUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(refreshDto)
  }
);}




export const getAuthControllerRefreshMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerRefresh>>, TError,{data: BodyType<RefreshDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof authControllerRefresh>>, TError,{data: BodyType<RefreshDto>}, TContext> => {

const mutationKey = ['authControllerRefresh'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authControllerRefresh>>, {data: BodyType<RefreshDto>}> = (props) => {
          const {data} = props ?? {};

          return  authControllerRefresh(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthControllerRefreshMutationResult = NonNullable<Awaited<ReturnType<typeof authControllerRefresh>>>
    export type AuthControllerRefreshMutationBody = BodyType<RefreshDto>
    export type AuthControllerRefreshMutationError = ErrorType<unknown>

    export const useAuthControllerRefresh = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerRefresh>>, TError,{data: BodyType<RefreshDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authControllerRefresh>>,
        TError,
        {data: BodyType<RefreshDto>},
        TContext
      > => {
      return useMutation(getAuthControllerRefreshMutationOptions(options), queryClient);
    }

export const getAuthControllerLogoutUrl = () => {




  return `/api/auth/logout`
}

export const authControllerLogout = async (logoutDto: LogoutDto, options?: RequestInit): Promise<LogoutResponseDto> => {

  return customFetch<LogoutResponseDto>(getAuthControllerLogoutUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(logoutDto)
  }
);}




export const getAuthControllerLogoutMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerLogout>>, TError,{data: BodyType<LogoutDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof authControllerLogout>>, TError,{data: BodyType<LogoutDto>}, TContext> => {

const mutationKey = ['authControllerLogout'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof authControllerLogout>>, {data: BodyType<LogoutDto>}> = (props) => {
          const {data} = props ?? {};

          return  authControllerLogout(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AuthControllerLogoutMutationResult = NonNullable<Awaited<ReturnType<typeof authControllerLogout>>>
    export type AuthControllerLogoutMutationBody = BodyType<LogoutDto>
    export type AuthControllerLogoutMutationError = ErrorType<unknown>

    export const useAuthControllerLogout = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof authControllerLogout>>, TError,{data: BodyType<LogoutDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof authControllerLogout>>,
        TError,
        {data: BodyType<LogoutDto>},
        TContext
      > => {
      return useMutation(getAuthControllerLogoutMutationOptions(options), queryClient);
    }

export const getAuthControllerGetMeUrl = () => {




  return `/api/auth/me`
}

export const authControllerGetMe = async ( options?: RequestInit): Promise<MeResponseDto> => {

  return customFetch<MeResponseDto>(getAuthControllerGetMeUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAuthControllerGetMeQueryKey = () => {
    return [
    `/api/auth/me`
    ] as const;
    }


export const getAuthControllerGetMeQueryOptions = <TData = Awaited<ReturnType<typeof authControllerGetMe>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAuthControllerGetMeQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof authControllerGetMe>>> = ({ signal }) => authControllerGetMe({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AuthControllerGetMeQueryResult = NonNullable<Awaited<ReturnType<typeof authControllerGetMe>>>
export type AuthControllerGetMeQueryError = ErrorType<unknown>


export function useAuthControllerGetMe<TData = Awaited<ReturnType<typeof authControllerGetMe>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof authControllerGetMe>>,
          TError,
          Awaited<ReturnType<typeof authControllerGetMe>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAuthControllerGetMe<TData = Awaited<ReturnType<typeof authControllerGetMe>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof authControllerGetMe>>,
          TError,
          Awaited<ReturnType<typeof authControllerGetMe>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAuthControllerGetMe<TData = Awaited<ReturnType<typeof authControllerGetMe>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useAuthControllerGetMe<TData = Awaited<ReturnType<typeof authControllerGetMe>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof authControllerGetMe>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAuthControllerGetMeQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getCarbonControllerGetAllCurrentUrl = () => {




  return `/api/carbon/current`
}

export const carbonControllerGetAllCurrent = async ( options?: RequestInit): Promise<AllRegionsCurrentDto> => {

  return customFetch<AllRegionsCurrentDto>(getCarbonControllerGetAllCurrentUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCarbonControllerGetAllCurrentQueryKey = () => {
    return [
    `/api/carbon/current`
    ] as const;
    }


export const getCarbonControllerGetAllCurrentQueryOptions = <TData = Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCarbonControllerGetAllCurrentQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>> = ({ signal }) => carbonControllerGetAllCurrent({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CarbonControllerGetAllCurrentQueryResult = NonNullable<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>>
export type CarbonControllerGetAllCurrentQueryError = ErrorType<unknown>


export function useCarbonControllerGetAllCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetAllCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetAllCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useCarbonControllerGetAllCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetAllCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCarbonControllerGetAllCurrentQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getCarbonControllerGetRegionCurrentUrl = (regionCode: string,) => {




  return `/api/carbon/current/${regionCode}`
}

export const carbonControllerGetRegionCurrent = async (regionCode: string, options?: RequestInit): Promise<RegionCurrentDetailDto> => {

  return customFetch<RegionCurrentDetailDto>(getCarbonControllerGetRegionCurrentUrl(regionCode),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCarbonControllerGetRegionCurrentQueryKey = (regionCode: string,) => {
    return [
    `/api/carbon/current/${regionCode}`
    ] as const;
    }


export const getCarbonControllerGetRegionCurrentQueryOptions = <TData = Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError = ErrorType<unknown>>(regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCarbonControllerGetRegionCurrentQueryKey(regionCode);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>> = ({ signal }) => carbonControllerGetRegionCurrent(regionCode, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: regionCode !== null && regionCode !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CarbonControllerGetRegionCurrentQueryResult = NonNullable<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>>
export type CarbonControllerGetRegionCurrentQueryError = ErrorType<unknown>


export function useCarbonControllerGetRegionCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError = ErrorType<unknown>>(
 regionCode: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetRegionCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetRegionCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useCarbonControllerGetRegionCurrent<TData = Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetRegionCurrent>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCarbonControllerGetRegionCurrentQueryOptions(regionCode,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getCarbonControllerGetHistoryUrl = (regionCode: string,
    params?: CarbonControllerGetHistoryParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/carbon/history/${regionCode}?${stringifiedParams}` : `/api/carbon/history/${regionCode}`
}

export const carbonControllerGetHistory = async (regionCode: string,
    params?: CarbonControllerGetHistoryParams, options?: RequestInit): Promise<HistoryResponseDto> => {

  return customFetch<HistoryResponseDto>(getCarbonControllerGetHistoryUrl(regionCode,params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCarbonControllerGetHistoryQueryKey = (regionCode: string,
    params?: CarbonControllerGetHistoryParams,) => {
    return [
    `/api/carbon/history/${regionCode}`, ...(params ? [params] : [])
    ] as const;
    }


export const getCarbonControllerGetHistoryQueryOptions = <TData = Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError = ErrorType<unknown>>(regionCode: string,
    params?: CarbonControllerGetHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCarbonControllerGetHistoryQueryKey(regionCode,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof carbonControllerGetHistory>>> = ({ signal }) => carbonControllerGetHistory(regionCode,params, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: regionCode !== null && regionCode !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CarbonControllerGetHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof carbonControllerGetHistory>>>
export type CarbonControllerGetHistoryQueryError = ErrorType<unknown>


export function useCarbonControllerGetHistory<TData = Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError = ErrorType<unknown>>(
 regionCode: string,
    params: undefined |  CarbonControllerGetHistoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetHistory>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetHistory>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetHistory<TData = Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError = ErrorType<unknown>>(
 regionCode: string,
    params?: CarbonControllerGetHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetHistory>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetHistory>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetHistory<TData = Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError = ErrorType<unknown>>(
 regionCode: string,
    params?: CarbonControllerGetHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useCarbonControllerGetHistory<TData = Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError = ErrorType<unknown>>(
 regionCode: string,
    params?: CarbonControllerGetHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCarbonControllerGetHistoryQueryOptions(regionCode,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getCarbonControllerGetForecastUrl = (regionCode: string,) => {




  return `/api/carbon/forecast/${regionCode}`
}

export const carbonControllerGetForecast = async (regionCode: string, options?: RequestInit): Promise<ForecastResponseDto> => {

  return customFetch<ForecastResponseDto>(getCarbonControllerGetForecastUrl(regionCode),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCarbonControllerGetForecastQueryKey = (regionCode: string,) => {
    return [
    `/api/carbon/forecast/${regionCode}`
    ] as const;
    }


export const getCarbonControllerGetForecastQueryOptions = <TData = Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError = ErrorType<unknown>>(regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCarbonControllerGetForecastQueryKey(regionCode);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof carbonControllerGetForecast>>> = ({ signal }) => carbonControllerGetForecast(regionCode, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: regionCode !== null && regionCode !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CarbonControllerGetForecastQueryResult = NonNullable<Awaited<ReturnType<typeof carbonControllerGetForecast>>>
export type CarbonControllerGetForecastQueryError = ErrorType<unknown>


export function useCarbonControllerGetForecast<TData = Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError = ErrorType<unknown>>(
 regionCode: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetForecast>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetForecast>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetForecast<TData = Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetForecast>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetForecast>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetForecast<TData = Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useCarbonControllerGetForecast<TData = Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetForecast>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCarbonControllerGetForecastQueryOptions(regionCode,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getCarbonControllerGetGenerationMixUrl = (regionCode: string,) => {




  return `/api/carbon/generation-mix/${regionCode}`
}

export const carbonControllerGetGenerationMix = async (regionCode: string, options?: RequestInit): Promise<GenerationMixResponseDto> => {

  return customFetch<GenerationMixResponseDto>(getCarbonControllerGetGenerationMixUrl(regionCode),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCarbonControllerGetGenerationMixQueryKey = (regionCode: string,) => {
    return [
    `/api/carbon/generation-mix/${regionCode}`
    ] as const;
    }


export const getCarbonControllerGetGenerationMixQueryOptions = <TData = Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError = ErrorType<unknown>>(regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCarbonControllerGetGenerationMixQueryKey(regionCode);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>> = ({ signal }) => carbonControllerGetGenerationMix(regionCode, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: regionCode !== null && regionCode !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CarbonControllerGetGenerationMixQueryResult = NonNullable<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>>
export type CarbonControllerGetGenerationMixQueryError = ErrorType<unknown>


export function useCarbonControllerGetGenerationMix<TData = Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError = ErrorType<unknown>>(
 regionCode: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetGenerationMix<TData = Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>,
          TError,
          Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useCarbonControllerGetGenerationMix<TData = Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useCarbonControllerGetGenerationMix<TData = Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError = ErrorType<unknown>>(
 regionCode: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof carbonControllerGetGenerationMix>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCarbonControllerGetGenerationMixQueryOptions(regionCode,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getHeatmapControllerGetHeatmapUrl = () => {




  return `/api/heatmap`
}

export const heatmapControllerGetHeatmap = async ( options?: RequestInit): Promise<HeatmapResponseDto> => {

  return customFetch<HeatmapResponseDto>(getHeatmapControllerGetHeatmapUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getHeatmapControllerGetHeatmapQueryKey = () => {
    return [
    `/api/heatmap`
    ] as const;
    }


export const getHeatmapControllerGetHeatmapQueryOptions = <TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getHeatmapControllerGetHeatmapQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>> = ({ signal }) => heatmapControllerGetHeatmap({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type HeatmapControllerGetHeatmapQueryResult = NonNullable<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>>
export type HeatmapControllerGetHeatmapQueryError = ErrorType<unknown>


export function useHeatmapControllerGetHeatmap<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>,
          TError,
          Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useHeatmapControllerGetHeatmap<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>,
          TError,
          Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useHeatmapControllerGetHeatmap<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useHeatmapControllerGetHeatmap<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmap>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getHeatmapControllerGetHeatmapQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getHeatmapControllerGetHeatmapHistoryUrl = (params?: HeatmapControllerGetHeatmapHistoryParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/heatmap/history?${stringifiedParams}` : `/api/heatmap/history`
}

export const heatmapControllerGetHeatmapHistory = async (params?: HeatmapControllerGetHeatmapHistoryParams, options?: RequestInit): Promise<HeatmapHistoryResponseDto> => {

  return customFetch<HeatmapHistoryResponseDto>(getHeatmapControllerGetHeatmapHistoryUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getHeatmapControllerGetHeatmapHistoryQueryKey = (params?: HeatmapControllerGetHeatmapHistoryParams,) => {
    return [
    `/api/heatmap/history`, ...(params ? [params] : [])
    ] as const;
    }


export const getHeatmapControllerGetHeatmapHistoryQueryOptions = <TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError = ErrorType<unknown>>(params?: HeatmapControllerGetHeatmapHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getHeatmapControllerGetHeatmapHistoryQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>> = ({ signal }) => heatmapControllerGetHeatmapHistory(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type HeatmapControllerGetHeatmapHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>>
export type HeatmapControllerGetHeatmapHistoryQueryError = ErrorType<unknown>


export function useHeatmapControllerGetHeatmapHistory<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError = ErrorType<unknown>>(
 params: undefined |  HeatmapControllerGetHeatmapHistoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>,
          TError,
          Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useHeatmapControllerGetHeatmapHistory<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError = ErrorType<unknown>>(
 params?: HeatmapControllerGetHeatmapHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>,
          TError,
          Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useHeatmapControllerGetHeatmapHistory<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError = ErrorType<unknown>>(
 params?: HeatmapControllerGetHeatmapHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useHeatmapControllerGetHeatmapHistory<TData = Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError = ErrorType<unknown>>(
 params?: HeatmapControllerGetHeatmapHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof heatmapControllerGetHeatmapHistory>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getHeatmapControllerGetHeatmapHistoryQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getVehiclesControllerListUrl = () => {




  return `/api/vehicles`
}

export const vehiclesControllerList = async ( options?: RequestInit): Promise<VehicleListResponseDto> => {

  return customFetch<VehicleListResponseDto>(getVehiclesControllerListUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getVehiclesControllerListQueryKey = () => {
    return [
    `/api/vehicles`
    ] as const;
    }


export const getVehiclesControllerListQueryOptions = <TData = Awaited<ReturnType<typeof vehiclesControllerList>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getVehiclesControllerListQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof vehiclesControllerList>>> = ({ signal }) => vehiclesControllerList({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type VehiclesControllerListQueryResult = NonNullable<Awaited<ReturnType<typeof vehiclesControllerList>>>
export type VehiclesControllerListQueryError = ErrorType<unknown>


export function useVehiclesControllerList<TData = Awaited<ReturnType<typeof vehiclesControllerList>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof vehiclesControllerList>>,
          TError,
          Awaited<ReturnType<typeof vehiclesControllerList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useVehiclesControllerList<TData = Awaited<ReturnType<typeof vehiclesControllerList>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof vehiclesControllerList>>,
          TError,
          Awaited<ReturnType<typeof vehiclesControllerList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useVehiclesControllerList<TData = Awaited<ReturnType<typeof vehiclesControllerList>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useVehiclesControllerList<TData = Awaited<ReturnType<typeof vehiclesControllerList>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof vehiclesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getVehiclesControllerListQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getVehiclesControllerCreateUrl = () => {




  return `/api/vehicles`
}

export const vehiclesControllerCreate = async (createVehicleDto: CreateVehicleDto, options?: RequestInit): Promise<VehicleResponseDto> => {

  return customFetch<VehicleResponseDto>(getVehiclesControllerCreateUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(createVehicleDto)
  }
);}




export const getVehiclesControllerCreateMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerCreate>>, TError,{data: BodyType<CreateVehicleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerCreate>>, TError,{data: BodyType<CreateVehicleDto>}, TContext> => {

const mutationKey = ['vehiclesControllerCreate'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof vehiclesControllerCreate>>, {data: BodyType<CreateVehicleDto>}> = (props) => {
          const {data} = props ?? {};

          return  vehiclesControllerCreate(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type VehiclesControllerCreateMutationResult = NonNullable<Awaited<ReturnType<typeof vehiclesControllerCreate>>>
    export type VehiclesControllerCreateMutationBody = BodyType<CreateVehicleDto>
    export type VehiclesControllerCreateMutationError = ErrorType<unknown>

    export const useVehiclesControllerCreate = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerCreate>>, TError,{data: BodyType<CreateVehicleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof vehiclesControllerCreate>>,
        TError,
        {data: BodyType<CreateVehicleDto>},
        TContext
      > => {
      return useMutation(getVehiclesControllerCreateMutationOptions(options), queryClient);
    }

export const getVehiclesControllerUpdateUrl = (id: string,) => {




  return `/api/vehicles/${id}`
}

export const vehiclesControllerUpdate = async (id: string,
    updateVehicleDto: UpdateVehicleDto, options?: RequestInit): Promise<VehicleResponseDto> => {

  return customFetch<VehicleResponseDto>(getVehiclesControllerUpdateUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(updateVehicleDto)
  }
);}




export const getVehiclesControllerUpdateMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerUpdate>>, TError,{id: string;data: BodyType<UpdateVehicleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerUpdate>>, TError,{id: string;data: BodyType<UpdateVehicleDto>}, TContext> => {

const mutationKey = ['vehiclesControllerUpdate'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof vehiclesControllerUpdate>>, {id: string;data: BodyType<UpdateVehicleDto>}> = (props) => {
          const {id,data} = props ?? {};

          return  vehiclesControllerUpdate(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type VehiclesControllerUpdateMutationResult = NonNullable<Awaited<ReturnType<typeof vehiclesControllerUpdate>>>
    export type VehiclesControllerUpdateMutationBody = BodyType<UpdateVehicleDto>
    export type VehiclesControllerUpdateMutationError = ErrorType<unknown>

    export const useVehiclesControllerUpdate = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerUpdate>>, TError,{id: string;data: BodyType<UpdateVehicleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof vehiclesControllerUpdate>>,
        TError,
        {id: string;data: BodyType<UpdateVehicleDto>},
        TContext
      > => {
      return useMutation(getVehiclesControllerUpdateMutationOptions(options), queryClient);
    }

export const getVehiclesControllerRemoveUrl = (id: string,) => {




  return `/api/vehicles/${id}`
}

export const vehiclesControllerRemove = async (id: string, options?: RequestInit): Promise<VehicleDeleteResponseDto> => {

  return customFetch<VehicleDeleteResponseDto>(getVehiclesControllerRemoveUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}




export const getVehiclesControllerRemoveMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerRemove>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerRemove>>, TError,{id: string}, TContext> => {

const mutationKey = ['vehiclesControllerRemove'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof vehiclesControllerRemove>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  vehiclesControllerRemove(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type VehiclesControllerRemoveMutationResult = NonNullable<Awaited<ReturnType<typeof vehiclesControllerRemove>>>

    export type VehiclesControllerRemoveMutationError = ErrorType<unknown>

    export const useVehiclesControllerRemove = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof vehiclesControllerRemove>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof vehiclesControllerRemove>>,
        TError,
        {id: string},
        TContext
      > => {
      return useMutation(getVehiclesControllerRemoveMutationOptions(options), queryClient);
    }

export const getSchedulesControllerCreateUrl = () => {




  return `/api/schedules`
}

export const schedulesControllerCreate = async (createScheduleDto: CreateScheduleDto, options?: RequestInit): Promise<ScheduleResponseDto> => {

  return customFetch<ScheduleResponseDto>(getSchedulesControllerCreateUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(createScheduleDto)
  }
);}




export const getSchedulesControllerCreateMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCreate>>, TError,{data: BodyType<CreateScheduleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCreate>>, TError,{data: BodyType<CreateScheduleDto>}, TContext> => {

const mutationKey = ['schedulesControllerCreate'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof schedulesControllerCreate>>, {data: BodyType<CreateScheduleDto>}> = (props) => {
          const {data} = props ?? {};

          return  schedulesControllerCreate(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SchedulesControllerCreateMutationResult = NonNullable<Awaited<ReturnType<typeof schedulesControllerCreate>>>
    export type SchedulesControllerCreateMutationBody = BodyType<CreateScheduleDto>
    export type SchedulesControllerCreateMutationError = ErrorType<unknown>

    export const useSchedulesControllerCreate = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCreate>>, TError,{data: BodyType<CreateScheduleDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof schedulesControllerCreate>>,
        TError,
        {data: BodyType<CreateScheduleDto>},
        TContext
      > => {
      return useMutation(getSchedulesControllerCreateMutationOptions(options), queryClient);
    }

export const getSchedulesControllerListUrl = (params?: SchedulesControllerListParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/schedules?${stringifiedParams}` : `/api/schedules`
}

export const schedulesControllerList = async (params?: SchedulesControllerListParams, options?: RequestInit): Promise<ScheduleListResponseDto> => {

  return customFetch<ScheduleListResponseDto>(getSchedulesControllerListUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getSchedulesControllerListQueryKey = (params?: SchedulesControllerListParams,) => {
    return [
    `/api/schedules`, ...(params ? [params] : [])
    ] as const;
    }


export const getSchedulesControllerListQueryOptions = <TData = Awaited<ReturnType<typeof schedulesControllerList>>, TError = ErrorType<unknown>>(params?: SchedulesControllerListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getSchedulesControllerListQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof schedulesControllerList>>> = ({ signal }) => schedulesControllerList(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type SchedulesControllerListQueryResult = NonNullable<Awaited<ReturnType<typeof schedulesControllerList>>>
export type SchedulesControllerListQueryError = ErrorType<unknown>


export function useSchedulesControllerList<TData = Awaited<ReturnType<typeof schedulesControllerList>>, TError = ErrorType<unknown>>(
 params: undefined |  SchedulesControllerListParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof schedulesControllerList>>,
          TError,
          Awaited<ReturnType<typeof schedulesControllerList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSchedulesControllerList<TData = Awaited<ReturnType<typeof schedulesControllerList>>, TError = ErrorType<unknown>>(
 params?: SchedulesControllerListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof schedulesControllerList>>,
          TError,
          Awaited<ReturnType<typeof schedulesControllerList>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSchedulesControllerList<TData = Awaited<ReturnType<typeof schedulesControllerList>>, TError = ErrorType<unknown>>(
 params?: SchedulesControllerListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useSchedulesControllerList<TData = Awaited<ReturnType<typeof schedulesControllerList>>, TError = ErrorType<unknown>>(
 params?: SchedulesControllerListParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerList>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getSchedulesControllerListQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getSchedulesControllerGetByIdUrl = (id: string,) => {




  return `/api/schedules/${id}`
}

export const schedulesControllerGetById = async (id: string, options?: RequestInit): Promise<ScheduleResponseDto> => {

  return customFetch<ScheduleResponseDto>(getSchedulesControllerGetByIdUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getSchedulesControllerGetByIdQueryKey = (id: string,) => {
    return [
    `/api/schedules/${id}`
    ] as const;
    }


export const getSchedulesControllerGetByIdQueryOptions = <TData = Awaited<ReturnType<typeof schedulesControllerGetById>>, TError = ErrorType<unknown>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getSchedulesControllerGetByIdQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof schedulesControllerGetById>>> = ({ signal }) => schedulesControllerGetById(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type SchedulesControllerGetByIdQueryResult = NonNullable<Awaited<ReturnType<typeof schedulesControllerGetById>>>
export type SchedulesControllerGetByIdQueryError = ErrorType<unknown>


export function useSchedulesControllerGetById<TData = Awaited<ReturnType<typeof schedulesControllerGetById>>, TError = ErrorType<unknown>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof schedulesControllerGetById>>,
          TError,
          Awaited<ReturnType<typeof schedulesControllerGetById>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSchedulesControllerGetById<TData = Awaited<ReturnType<typeof schedulesControllerGetById>>, TError = ErrorType<unknown>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof schedulesControllerGetById>>,
          TError,
          Awaited<ReturnType<typeof schedulesControllerGetById>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSchedulesControllerGetById<TData = Awaited<ReturnType<typeof schedulesControllerGetById>>, TError = ErrorType<unknown>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useSchedulesControllerGetById<TData = Awaited<ReturnType<typeof schedulesControllerGetById>>, TError = ErrorType<unknown>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof schedulesControllerGetById>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getSchedulesControllerGetByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getSchedulesControllerCancelUrl = (id: string,) => {




  return `/api/schedules/${id}/cancel`
}

export const schedulesControllerCancel = async (id: string, options?: RequestInit): Promise<CancelResponseDto> => {

  return customFetch<CancelResponseDto>(getSchedulesControllerCancelUrl(id),
  {
    ...options,
    method: 'PATCH'


  }
);}




export const getSchedulesControllerCancelMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCancel>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCancel>>, TError,{id: string}, TContext> => {

const mutationKey = ['schedulesControllerCancel'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof schedulesControllerCancel>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  schedulesControllerCancel(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SchedulesControllerCancelMutationResult = NonNullable<Awaited<ReturnType<typeof schedulesControllerCancel>>>

    export type SchedulesControllerCancelMutationError = ErrorType<unknown>

    export const useSchedulesControllerCancel = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerCancel>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof schedulesControllerCancel>>,
        TError,
        {id: string},
        TContext
      > => {
      return useMutation(getSchedulesControllerCancelMutationOptions(options), queryClient);
    }

export const getSchedulesControllerCompleteUrl = (id: string,) => {




  return `/api/schedules/${id}/complete`
}

export const schedulesControllerComplete = async (id: string, options?: RequestInit): Promise<CompleteResponseDto> => {

  return customFetch<CompleteResponseDto>(getSchedulesControllerCompleteUrl(id),
  {
    ...options,
    method: 'PATCH'


  }
);}




export const getSchedulesControllerCompleteMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerComplete>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerComplete>>, TError,{id: string}, TContext> => {

const mutationKey = ['schedulesControllerComplete'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof schedulesControllerComplete>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  schedulesControllerComplete(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SchedulesControllerCompleteMutationResult = NonNullable<Awaited<ReturnType<typeof schedulesControllerComplete>>>

    export type SchedulesControllerCompleteMutationError = ErrorType<unknown>

    export const useSchedulesControllerComplete = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof schedulesControllerComplete>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof schedulesControllerComplete>>,
        TError,
        {id: string},
        TContext
      > => {
      return useMutation(getSchedulesControllerCompleteMutationOptions(options), queryClient);
    }

export const getDashboardControllerGetSessionsUrl = (params?: DashboardControllerGetSessionsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/dashboard/sessions?${stringifiedParams}` : `/api/dashboard/sessions`
}

export const dashboardControllerGetSessions = async (params?: DashboardControllerGetSessionsParams, options?: RequestInit): Promise<SessionListResponseDto> => {

  return customFetch<SessionListResponseDto>(getDashboardControllerGetSessionsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getDashboardControllerGetSessionsQueryKey = (params?: DashboardControllerGetSessionsParams,) => {
    return [
    `/api/dashboard/sessions`, ...(params ? [params] : [])
    ] as const;
    }


export const getDashboardControllerGetSessionsQueryOptions = <TData = Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError = ErrorType<unknown>>(params?: DashboardControllerGetSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getDashboardControllerGetSessionsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof dashboardControllerGetSessions>>> = ({ signal }) => dashboardControllerGetSessions(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type DashboardControllerGetSessionsQueryResult = NonNullable<Awaited<ReturnType<typeof dashboardControllerGetSessions>>>
export type DashboardControllerGetSessionsQueryError = ErrorType<unknown>


export function useDashboardControllerGetSessions<TData = Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError = ErrorType<unknown>>(
 params: undefined |  DashboardControllerGetSessionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetSessions>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetSessions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetSessions<TData = Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetSessions>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetSessions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetSessions<TData = Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useDashboardControllerGetSessions<TData = Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSessions>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getDashboardControllerGetSessionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getDashboardControllerGetSavingsUrl = () => {




  return `/api/dashboard/savings`
}

export const dashboardControllerGetSavings = async ( options?: RequestInit): Promise<SavingsSummaryDto> => {

  return customFetch<SavingsSummaryDto>(getDashboardControllerGetSavingsUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getDashboardControllerGetSavingsQueryKey = () => {
    return [
    `/api/dashboard/savings`
    ] as const;
    }


export const getDashboardControllerGetSavingsQueryOptions = <TData = Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getDashboardControllerGetSavingsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof dashboardControllerGetSavings>>> = ({ signal }) => dashboardControllerGetSavings({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type DashboardControllerGetSavingsQueryResult = NonNullable<Awaited<ReturnType<typeof dashboardControllerGetSavings>>>
export type DashboardControllerGetSavingsQueryError = ErrorType<unknown>


export function useDashboardControllerGetSavings<TData = Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetSavings>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetSavings>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetSavings<TData = Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetSavings>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetSavings>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetSavings<TData = Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useDashboardControllerGetSavings<TData = Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetSavings>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getDashboardControllerGetSavingsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getDashboardControllerGetTimelineUrl = (params?: DashboardControllerGetTimelineParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/dashboard/savings/timeline?${stringifiedParams}` : `/api/dashboard/savings/timeline`
}

export const dashboardControllerGetTimeline = async (params?: DashboardControllerGetTimelineParams, options?: RequestInit): Promise<TimelineResponseDto> => {

  return customFetch<TimelineResponseDto>(getDashboardControllerGetTimelineUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getDashboardControllerGetTimelineQueryKey = (params?: DashboardControllerGetTimelineParams,) => {
    return [
    `/api/dashboard/savings/timeline`, ...(params ? [params] : [])
    ] as const;
    }


export const getDashboardControllerGetTimelineQueryOptions = <TData = Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError = ErrorType<unknown>>(params?: DashboardControllerGetTimelineParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getDashboardControllerGetTimelineQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>> = ({ signal }) => dashboardControllerGetTimeline(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type DashboardControllerGetTimelineQueryResult = NonNullable<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>>
export type DashboardControllerGetTimelineQueryError = ErrorType<unknown>


export function useDashboardControllerGetTimeline<TData = Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError = ErrorType<unknown>>(
 params: undefined |  DashboardControllerGetTimelineParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetTimeline>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetTimeline>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetTimeline<TData = Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetTimelineParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof dashboardControllerGetTimeline>>,
          TError,
          Awaited<ReturnType<typeof dashboardControllerGetTimeline>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDashboardControllerGetTimeline<TData = Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetTimelineParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useDashboardControllerGetTimeline<TData = Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError = ErrorType<unknown>>(
 params?: DashboardControllerGetTimelineParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof dashboardControllerGetTimeline>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getDashboardControllerGetTimelineQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getAdminControllerGetUsersUrl = (params?: AdminControllerGetUsersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/admin/users?${stringifiedParams}` : `/api/admin/users`
}

export const adminControllerGetUsers = async (params?: AdminControllerGetUsersParams, options?: RequestInit): Promise<AdminUserListResponseDto> => {

  return customFetch<AdminUserListResponseDto>(getAdminControllerGetUsersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminControllerGetUsersQueryKey = (params?: AdminControllerGetUsersParams,) => {
    return [
    `/api/admin/users`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminControllerGetUsersQueryOptions = <TData = Awaited<ReturnType<typeof adminControllerGetUsers>>, TError = ErrorType<unknown>>(params?: AdminControllerGetUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminControllerGetUsersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminControllerGetUsers>>> = ({ signal }) => adminControllerGetUsers(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminControllerGetUsersQueryResult = NonNullable<Awaited<ReturnType<typeof adminControllerGetUsers>>>
export type AdminControllerGetUsersQueryError = ErrorType<unknown>


export function useAdminControllerGetUsers<TData = Awaited<ReturnType<typeof adminControllerGetUsers>>, TError = ErrorType<unknown>>(
 params: undefined |  AdminControllerGetUsersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetUsers>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetUsers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetUsers<TData = Awaited<ReturnType<typeof adminControllerGetUsers>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetUsers>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetUsers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetUsers<TData = Awaited<ReturnType<typeof adminControllerGetUsers>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useAdminControllerGetUsers<TData = Awaited<ReturnType<typeof adminControllerGetUsers>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetUsers>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminControllerGetUsersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getAdminControllerDeactivateUserUrl = (id: string,) => {




  return `/api/admin/users/${id}/deactivate`
}

export const adminControllerDeactivateUser = async (id: string, options?: RequestInit): Promise<ToggleActiveResponseDto> => {

  return customFetch<ToggleActiveResponseDto>(getAdminControllerDeactivateUserUrl(id),
  {
    ...options,
    method: 'PATCH'


  }
);}




export const getAdminControllerDeactivateUserMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerDeactivateUser>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof adminControllerDeactivateUser>>, TError,{id: string}, TContext> => {

const mutationKey = ['adminControllerDeactivateUser'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminControllerDeactivateUser>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  adminControllerDeactivateUser(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminControllerDeactivateUserMutationResult = NonNullable<Awaited<ReturnType<typeof adminControllerDeactivateUser>>>

    export type AdminControllerDeactivateUserMutationError = ErrorType<unknown>

    export const useAdminControllerDeactivateUser = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerDeactivateUser>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminControllerDeactivateUser>>,
        TError,
        {id: string},
        TContext
      > => {
      return useMutation(getAdminControllerDeactivateUserMutationOptions(options), queryClient);
    }

export const getAdminControllerActivateUserUrl = (id: string,) => {




  return `/api/admin/users/${id}/activate`
}

export const adminControllerActivateUser = async (id: string, options?: RequestInit): Promise<ToggleActiveResponseDto> => {

  return customFetch<ToggleActiveResponseDto>(getAdminControllerActivateUserUrl(id),
  {
    ...options,
    method: 'PATCH'


  }
);}




export const getAdminControllerActivateUserMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerActivateUser>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof adminControllerActivateUser>>, TError,{id: string}, TContext> => {

const mutationKey = ['adminControllerActivateUser'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminControllerActivateUser>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  adminControllerActivateUser(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminControllerActivateUserMutationResult = NonNullable<Awaited<ReturnType<typeof adminControllerActivateUser>>>

    export type AdminControllerActivateUserMutationError = ErrorType<unknown>

    export const useAdminControllerActivateUser = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerActivateUser>>, TError,{id: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminControllerActivateUser>>,
        TError,
        {id: string},
        TContext
      > => {
      return useMutation(getAdminControllerActivateUserMutationOptions(options), queryClient);
    }

export const getAdminControllerGetHealthUrl = () => {




  return `/api/admin/health`
}

export const adminControllerGetHealth = async ( options?: RequestInit): Promise<HealthResponseDto> => {

  return customFetch<HealthResponseDto>(getAdminControllerGetHealthUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminControllerGetHealthQueryKey = () => {
    return [
    `/api/admin/health`
    ] as const;
    }


export const getAdminControllerGetHealthQueryOptions = <TData = Awaited<ReturnType<typeof adminControllerGetHealth>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminControllerGetHealthQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminControllerGetHealth>>> = ({ signal }) => adminControllerGetHealth({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminControllerGetHealthQueryResult = NonNullable<Awaited<ReturnType<typeof adminControllerGetHealth>>>
export type AdminControllerGetHealthQueryError = ErrorType<unknown>


export function useAdminControllerGetHealth<TData = Awaited<ReturnType<typeof adminControllerGetHealth>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetHealth>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetHealth>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetHealth<TData = Awaited<ReturnType<typeof adminControllerGetHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetHealth>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetHealth>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetHealth<TData = Awaited<ReturnType<typeof adminControllerGetHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useAdminControllerGetHealth<TData = Awaited<ReturnType<typeof adminControllerGetHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminControllerGetHealthQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getAdminControllerTriggerRetrainUrl = () => {




  return `/api/admin/retrain`
}

export const adminControllerTriggerRetrain = async ( options?: RequestInit): Promise<RetrainResponseDto> => {

  return customFetch<RetrainResponseDto>(getAdminControllerTriggerRetrainUrl(),
  {
    ...options,
    method: 'POST'


  }
);}




export const getAdminControllerTriggerRetrainMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerTriggerRetrain>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof adminControllerTriggerRetrain>>, TError,void, TContext> => {

const mutationKey = ['adminControllerTriggerRetrain'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminControllerTriggerRetrain>>, void> = () => {


          return  adminControllerTriggerRetrain(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminControllerTriggerRetrainMutationResult = NonNullable<Awaited<ReturnType<typeof adminControllerTriggerRetrain>>>

    export type AdminControllerTriggerRetrainMutationError = ErrorType<unknown>

    export const useAdminControllerTriggerRetrain = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminControllerTriggerRetrain>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminControllerTriggerRetrain>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getAdminControllerTriggerRetrainMutationOptions(options), queryClient);
    }

export const getAdminControllerGetAuditLogsUrl = (params?: AdminControllerGetAuditLogsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/admin/audit-logs?${stringifiedParams}` : `/api/admin/audit-logs`
}

export const adminControllerGetAuditLogs = async (params?: AdminControllerGetAuditLogsParams, options?: RequestInit): Promise<AuditLogListResponseDto> => {

  return customFetch<AuditLogListResponseDto>(getAdminControllerGetAuditLogsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminControllerGetAuditLogsQueryKey = (params?: AdminControllerGetAuditLogsParams,) => {
    return [
    `/api/admin/audit-logs`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminControllerGetAuditLogsQueryOptions = <TData = Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError = ErrorType<unknown>>(params?: AdminControllerGetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminControllerGetAuditLogsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>> = ({ signal }) => adminControllerGetAuditLogs(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminControllerGetAuditLogsQueryResult = NonNullable<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>>
export type AdminControllerGetAuditLogsQueryError = ErrorType<unknown>


export function useAdminControllerGetAuditLogs<TData = Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError = ErrorType<unknown>>(
 params: undefined |  AdminControllerGetAuditLogsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetAuditLogs>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetAuditLogs<TData = Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminControllerGetAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof adminControllerGetAuditLogs>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useAdminControllerGetAuditLogs<TData = Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useAdminControllerGetAuditLogs<TData = Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError = ErrorType<unknown>>(
 params?: AdminControllerGetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminControllerGetAuditLogs>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminControllerGetAuditLogsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







export const getPushTokensControllerRegisterUrl = () => {




  return `/api/push-tokens`
}

export const pushTokensControllerRegister = async (registerPushTokenDto: RegisterPushTokenDto, options?: RequestInit): Promise<PushTokenResponseDto> => {

  return customFetch<PushTokenResponseDto>(getPushTokensControllerRegisterUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(registerPushTokenDto)
  }
);}




export const getPushTokensControllerRegisterMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRegister>>, TError,{data: BodyType<RegisterPushTokenDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRegister>>, TError,{data: BodyType<RegisterPushTokenDto>}, TContext> => {

const mutationKey = ['pushTokensControllerRegister'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof pushTokensControllerRegister>>, {data: BodyType<RegisterPushTokenDto>}> = (props) => {
          const {data} = props ?? {};

          return  pushTokensControllerRegister(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PushTokensControllerRegisterMutationResult = NonNullable<Awaited<ReturnType<typeof pushTokensControllerRegister>>>
    export type PushTokensControllerRegisterMutationBody = BodyType<RegisterPushTokenDto>
    export type PushTokensControllerRegisterMutationError = ErrorType<unknown>

    export const usePushTokensControllerRegister = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRegister>>, TError,{data: BodyType<RegisterPushTokenDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof pushTokensControllerRegister>>,
        TError,
        {data: BodyType<RegisterPushTokenDto>},
        TContext
      > => {
      return useMutation(getPushTokensControllerRegisterMutationOptions(options), queryClient);
    }

export const getPushTokensControllerRemoveUrl = (token: string,) => {




  return `/api/push-tokens/${token}`
}

export const pushTokensControllerRemove = async (token: string, options?: RequestInit): Promise<PushTokenResponseDto> => {

  return customFetch<PushTokenResponseDto>(getPushTokensControllerRemoveUrl(token),
  {
    ...options,
    method: 'DELETE'


  }
);}




export const getPushTokensControllerRemoveMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRemove>>, TError,{token: string}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRemove>>, TError,{token: string}, TContext> => {

const mutationKey = ['pushTokensControllerRemove'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof pushTokensControllerRemove>>, {token: string}> = (props) => {
          const {token} = props ?? {};

          return  pushTokensControllerRemove(token,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PushTokensControllerRemoveMutationResult = NonNullable<Awaited<ReturnType<typeof pushTokensControllerRemove>>>

    export type PushTokensControllerRemoveMutationError = ErrorType<unknown>

    export const usePushTokensControllerRemove = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof pushTokensControllerRemove>>, TError,{token: string}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof pushTokensControllerRemove>>,
        TError,
        {token: string},
        TContext
      > => {
      return useMutation(getPushTokensControllerRemoveMutationOptions(options), queryClient);
    }

export const getCronControllerIngestCarbonDataUrl = () => {




  return `/api/jobs/ingest-carbon-data`
}

export const cronControllerIngestCarbonData = async ( options?: RequestInit): Promise<CronRunResponseDto> => {

  return customFetch<CronRunResponseDto>(getCronControllerIngestCarbonDataUrl(),
  {
    ...options,
    method: 'POST'


  }
);}




export const getCronControllerIngestCarbonDataMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cronControllerIngestCarbonData>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof cronControllerIngestCarbonData>>, TError,void, TContext> => {

const mutationKey = ['cronControllerIngestCarbonData'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cronControllerIngestCarbonData>>, void> = () => {


          return  cronControllerIngestCarbonData(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CronControllerIngestCarbonDataMutationResult = NonNullable<Awaited<ReturnType<typeof cronControllerIngestCarbonData>>>

    export type CronControllerIngestCarbonDataMutationError = ErrorType<unknown>

    export const useCronControllerIngestCarbonData = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cronControllerIngestCarbonData>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cronControllerIngestCarbonData>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getCronControllerIngestCarbonDataMutationOptions(options), queryClient);
    }

export const getCronControllerScanNotificationsUrl = () => {




  return `/api/jobs/scan-notifications`
}

export const cronControllerScanNotifications = async ( options?: RequestInit): Promise<NotificationCronResponseDto> => {

  return customFetch<NotificationCronResponseDto>(getCronControllerScanNotificationsUrl(),
  {
    ...options,
    method: 'POST'


  }
);}




export const getCronControllerScanNotificationsMutationOptions = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cronControllerScanNotifications>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof cronControllerScanNotifications>>, TError,void, TContext> => {

const mutationKey = ['cronControllerScanNotifications'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cronControllerScanNotifications>>, void> = () => {


          return  cronControllerScanNotifications(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CronControllerScanNotificationsMutationResult = NonNullable<Awaited<ReturnType<typeof cronControllerScanNotifications>>>

    export type CronControllerScanNotificationsMutationError = ErrorType<unknown>

    export const useCronControllerScanNotifications = <TError = ErrorType<unknown>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cronControllerScanNotifications>>, TError,void, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cronControllerScanNotifications>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getCronControllerScanNotificationsMutationOptions(options), queryClient);
    }

