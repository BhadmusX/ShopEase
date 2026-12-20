import fetchWithAuth from "../api/fetchwithAuth"
import {ApiError, createApiErrorFromResponse} from "./apiError";

const fetchFromDb = async (url, options) => {
    try{
        const response  = await fetchWithAuth(url, options);

        if(!response.ok){
            throw await createApiErrorFromResponse(response);
        }

        return await response.json();
    }catch(err){
        if(err instanceof ApiError || err?.code) {
            throw err;
        }
        throw new ApiError(
            err?.message || "Unable to connect to the server",
            "NETWORK_ERROR"
        );
    }
}

export default fetchFromDb;