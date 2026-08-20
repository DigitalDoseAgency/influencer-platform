import jwt from "jsonwebtoken";

export async function generateAuthURL(req, res) {
  try {
    const userId = req.user._id;
    const state = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    });
    const authUrl = `https://www.facebook.com/dialog/oauth?client_id=${process.env.META_APP_ID}&redirect_uri=${process.env.META_REDIRECT_URI}&scope=pages_show_list,pages_read_engagement,pages_manage_posts&response_type=code&state=${state}`;
    return res.redirect(authUrl);
  } catch (error) {
    console.log("Error in generateAuthURL", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

export async function metacallback(req, res) {
  try {
    const { code, state } = req.query;
    const decodedState = jwt.verify(state, process.env.ACCESS_TOKEN_SECRET);
    const userId = decodedState.userId;
    res.redirect(
      `/influencer?msg=${encodeURIComponent("Meta authentication successful")}`,
    );
  } catch (error) {
    console.log("Error in metacallback", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}
