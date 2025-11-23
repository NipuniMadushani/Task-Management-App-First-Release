import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  ImageBackground,
  ScrollView,
  Image,
  StyleSheet,
  Text,
  View,
  StatusBar,
  SafeAreaView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BarChart, PieChart } from "react-native-chart-kit";
import { useFocusEffect } from "@react-navigation/native";

import {
  Colors,
  Sizes,
  Fonts,
  CommonStyles,
  screenWidth,
} from "../../constants/styles";
import { Touchable } from "../../components/touchable";

const DashboardScreen = ({ navigation }) => {
  const categoryRef = useRef();
  const [name, setName] = useState("");
  const [greeting, setGreeting] = useState("Hello");
  const [dashboardStats, setDashboardStats] = useState([]);
  const [projectStats, setProjectStats] = useState({});

  // Fetch user once
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("user");
        const user = jsonValue != null ? JSON.parse(jsonValue) : null;
        setName(user?.username || "User");
      } catch (e) {
        console.error("Failed to fetch user:", e);
      }
    };
    fetchUser();

    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting("Good morning");
    else if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else if (hour >= 17 && hour < 21) setGreeting("Good evening");
    else setGreeting("Good night");
  }, []);

  // Fetch task dashboard stats
  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(
        `http://16.16.91.39:8080/api/v1/project/taskDashboard`
      );
      const result = await response.json();
      if (result.status === 200) {
        const projects = result.payload[0];
        console.warn(projects);
        const transformed = projects.map((item) => ({
          id: String(item.id),
          title:
            item.title === "PENDING"
              ? "Inprogress"
              : item.title.charAt(0).toUpperCase() +
                item.title.slice(1).toLowerCase(),
          description:
            item.id === 4
              ? `${item.description} member`
              : `${item.description ?? 0} task`,
          bgColor: Colors[item.bgColor.split(".")[1]] || "#ccc",
        }));
        setDashboardStats(transformed);
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    }
  };

  // Fetch project overview stats
  const fetchProjectStats = async () => {
    try {
      const response = await fetch(
        `http://16.16.91.39:8080/api/v1/project/projectDashboard`
      );
      const result = await response.json();
      if (result.status === 200) {
        const projects = result.payload[0]; // e.g. {"COMPLETED": 3, "TODO": 1}
        setProjectStats(projects);
      }
    } catch (error) {
      console.error("Error fetching project stats:", error);
    }
  };

  // Refresh stats on focus
  useFocusEffect(
    useCallback(() => {
      fetchDashboardStats();
      fetchProjectStats();
    }, [])
  );

  // Task chart data
const taskData = dashboardStats.filter((item) =>
  ["Total task", "Inprogress", "Completed", "Todo", "Hold"].includes(item.title)
);
  const labels = taskData.map((item) => item.title);
  const counts = taskData.map((item) =>
    parseInt(item.description.replace(/\D/g, ""))
  );
  const barData = { labels, datasets: [{ data: counts }] };
  const formatYLabel = (value) => {
    if (value >= 1000000) return `${value / 1000000}M`;
    if (value >= 1000) return `${value / 1000}K`;
    return value.toString();
  };

  // Project pie chart data
  const pieData = Object.keys(projectStats).map((key, index) => ({
    name: key,
    population: projectStats[key],
    color: ["#4CAF50", "#FF9800", "#2196F3", "#F44336"][index % 4],
    legendFontColor: "#333",
    legendFontSize: 14,
  }));

  const header = () => (
    <View style={{ backgroundColor: Colors.primaryColor }}>
      <ImageBackground
        source={require("../../assets/images/top_image2.png")}
        style={{ width: "100%" }}
        tintColor="rgba(241, 183,255,0.8)"
      >
        <SafeAreaView />
        <View style={styles.headerInfoWrapper}>
          <Image
            source={require("../../assets/images/users/user1.jpeg")}
            style={{ width: 60, height: 60, borderRadius: 30 }}
          />
          <View style={{ flex: 1, marginHorizontal: Sizes.fixPadding }}>
            <Text style={Fonts.whiteColor18SemiBold}>Hello {name}</Text>
            <Text style={{ ...Fonts.whiteColor15Medium, opacity: 0.8 }}>
              {greeting}
            </Text>
          </View>
          <Touchable onPress={() => navigation.push("Search")}>
            <Ionicons
              name="search-outline"
              color={Colors.whiteColor}
              size={24}
            />
          </Touchable>
          <Touchable onPress={() => navigation.push("Notification")}>
            <Ionicons
              name="notifications-outline"
              color={Colors.whiteColor}
              size={24}
              style={{ marginLeft: Sizes.fixPadding + 2 }}
            />
          </Touchable>
        </View>
      </ImageBackground>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.bodyBackColor }}>
      {header()}

      {/* Task Overview */}
      <View style={{ padding: 10 }}>
        <Text
          style={{
            textAlign: "center",
            fontSize: 18,
            fontWeight: "600",
            marginVertical: 10,
          }}
        >
          Task Overview
        </Text>
        <BarChart
          data={barData}
          width={screenWidth - 20}
          height={250}
          fromZero
          showValuesOnTopOfBars
          yAxisLabel=""
          yAxisSuffix=""
          formatYLabel={formatYLabel}
          chartConfig={{
            backgroundColor: "#fff",
            backgroundGradientFrom: "#f9f9f9",
            backgroundGradientTo: "#f9f9f9",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(67, 183, 106, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          style={{ borderRadius: 12, marginVertical: 10 }}
        />
      </View>

      {/* Project Overview Pie Chart */}
      <View style={{ padding: 10 }}>
        <Text
          style={{
            textAlign: "center",
            fontSize: 18,
            fontWeight: "600",
            marginVertical: 10,
          }}
        >
          Project Overview
        </Text>
        {pieData.length > 0 && (
          <PieChart
            data={pieData}
            width={screenWidth - 20}
            height={250}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
            chartConfig={{
              color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
            }}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  headerInfoWrapper: {
    ...CommonStyles.rowAlignCenter,
    paddingHorizontal: Sizes.fixPadding * 2,
    paddingTop: StatusBar.currentHeight + Sizes.fixPadding * 1.5,
    paddingBottom: Sizes.fixPadding + 2,
  },
});

export default DashboardScreen;
