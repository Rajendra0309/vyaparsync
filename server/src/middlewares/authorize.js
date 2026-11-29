const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Forbidden: you do not have access" });
        }
        next();
    };
};

module.exports = authorize;