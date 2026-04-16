// message , status code , error codes , error

export class HttpException extends Error {
    message: string;
    errorCode: any;
    statusCode: number;
    error:ErrorCodes;
    
    constructor(message:string,errorCode:ErrorCodes,statusCode:number,error:any){
        super(message)
        this.message = message 
       this.errorCode = errorCode
       this.statusCode = statusCode
       this.error = error
     }
        
    }
    export enum ErrorCodes {
        USER_NOT_FOUND =  1001, 
        USER_ALREADY_EXISTS = 1002,
        INCORRECT_PASSWORD = 1003,
        UNPROCESSABLE_ENTITY = 2001,
        INTERNAL_EXCEPTION = 3001,
        UNAUTHORIZED = 3001,
        PRODUCT_NOT_FOUND =  2001, 
        ADDRESS_NOT_FOUND = 1004,
        ADDRESS_DOES_NOT_BELONG_TO_USER = 1005,
        ORDER_DOES_NOT_FOUND = 6001
    }
