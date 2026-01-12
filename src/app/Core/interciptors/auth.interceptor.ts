import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authToken = localStorage.getItem('token');
  if(authToken && req.url != '/auth/login') {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${authToken}`
      }
    })
    console.log(clonedReq);
    
    return next(clonedReq);
  }
  console.log('it was here');
  console.log(authToken);
  
  return next(req);
};
