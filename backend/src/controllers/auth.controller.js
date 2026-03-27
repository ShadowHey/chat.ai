import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
export const signup = async (req, res) => {
    const fullName = req.body.fullName;
    const email = req.body.email;
    const password = req.body.password;
    try {
        if (!fullName || !email || !password) {
            return res.status(413).json(
                {
                    message: "Every field is required! Make sure to fill it."
                }
            );
        }
        if (password.length < 6) {
            return res.status(412).json(
                {
                    message: "Password must be at least 6 characters"
                }
            )
        }

        const user = await User.findOne({ email: email });
        if (user) return res.status(400).json(
            {
                message: "Email already exists",
            }
        )
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName: fullName,
            email: email,
            password: hashedPassword
        });

        generateToken(newUser._id, res);
        return res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            profilePic: newUser.profilePic,
        });





    } catch (error) {
        console.log("Error in signup controller", error.message);
        return res.status(500).json({ msg: "Internal Server Error" });

    }
}
export const login = async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    try {
        const user = await User.findOne({
            email: email
        })
        if (!user) {
            return res.status(500).json({ msg: "Invalid credentials!" });
        }

        const isPasswordCorrect = await bcrypt.compare(password , user.password);
        if (!isPasswordCorrect) {
            return res.status(500).json({ msg: "Invalid credentials!" });
        }
        generateToken(user._id , res);
        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic,
        });
    } catch (error) {
        console.log("Error in login controller: ", error.message);
        return res.status(500).json({ msg: "Internal Server Error" });

    }
}
export const logout = (req, res) => {
    try{
        res.cookie("jwt" , "" , {maxAge:0});
        res.status(500).json({ msg: "You have been logged out" });
    } catch(error) {
        console.log("Error in logout controller", error.message);
        return res.status(500).json({ msg: "Internal Server Error" });

    }
}
export const updateProfile = async (req,res) => {
    try {
        const{profilePic} = req.body;
        const userId = req.user._id;
        
        if(!profilePic){
            res.status(500).json({ msg: "Profile pic is required" });
        }

        const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const updatedUser = await User.findByIdAndUpdate(
            userId , 
            {profilePic:uploadResponse.secure_url} , 
            {new:true})
        res.status(200).json({ msg: "Error in update profile" });


    } catch (error) {
        console.log("Error in updateProfile Controller: ", error.message);
        return res.status(500).json({ msg: "Internal Server Error" });


    }

}
export const checkAuth = (req,res)=>{
    try{
        res.status(200).json(req.user);
    } catch(error){
        console.log("Error in checkAuth Controller: ", error.message);
        return res.status(500).json({ msg: "Internal Server Error" });

    }
}