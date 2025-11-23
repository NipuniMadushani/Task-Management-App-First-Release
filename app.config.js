export default {
  expo: {
    name: "BIMxCHAIN",
    slug: "task-app",
    version: "1.0.0",
    icon: "./assets/images/icon.png",
    android: {
      package: "com.expoapp.task", 
        usesCleartextTraffic: true,  // <-- Add this line
      adaptiveIcon: {
        foregroundImage: "./assets/images/icon.png",
        backgroundColor: "#FFFFFF"
      }
    },
    extra: {
      eas: {
        projectId: "5b2067e9-775c-4930-9521-4dad544a2846"
      }
    }
  }
};
