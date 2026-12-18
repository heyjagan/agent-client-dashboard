const errorHandler = (err,req,res,next) => {
    console.error(err.message);

    let statusCode = err.statusCode || 500;

    if(err.name === "ValidationError"){
        statusCode = 400;
    }

    if(err.name === "CastError"){
        statusCode = 400;
    }

    if(err.code === 11000){
        statusCode  = 409;
    }

    res.status(statusCode).json({
        message:err.message || "Internel Server Error",
    });
};

module.exports = errorHandler;
