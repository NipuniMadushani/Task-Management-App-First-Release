import {
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  SafeAreaView,
  Modal,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import {
  Colors,
  Fonts,
  Sizes,
  CommonStyles,
  FontFamily,
} from "../../constants/styles";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { TabView, TabBar } from "react-native-tab-view";
import * as Progress from "react-native-progress";
import { Touchable } from "../../components/touchable";
import { TouchableOpacity } from "react-native";
import { Circle } from "react-native-animated-spinkit";
import { useFocusEffect } from "@react-navigation/native";

const dummyMembers = [
  require("../../assets/images/users/user14.png"),
  require("../../assets/images/users/user12.png"),
  require("../../assets/images/users/user13.png"),
  require("../../assets/images/users/user3.png"),
  require("../../assets/images/users/user14.png"),
  require("../../assets/images/users/user11.png"),
  require("../../assets/images/users/user10.png"),
  require("../../assets/images/users/user9.png"),
  require("../../assets/images/users/user8.png"),
];

const ProjectScreen = ({ navigation, route }) => {
  const [index, setIndex] = useState(0);
  const [activeProjects, setactiveProjects] = useState([]);
  const [completeProjects, setcompleteProjects] = useState([]);
  const [isLoading, setisLoading] = useState(false);

  // Delete project if coming from route params
  useEffect(() => {
    if (route.params) {
      if (route.params.category === "complete") {
        deleteCompleteProject({ id: route.params.id });
      } else if (route.params.category === "active") {
        deleteActiveProject({ id: route.params.id });
      }
    }
  }, [route.params]);

  // Fetch projects when tab changes
  // useEffect(() => {
  //   setisLoading(true);
  //   if (index === 0) {
  //     fetchActiveProjects();
  //   } else if (index === 1) {
  //     fetchCompletedProjects();
  //   }
  // }, [index]);
  useFocusEffect(
    useCallback(() => {
      setisLoading(true);
      if (index === 0) {
        fetchActiveProjects();
      } else if (index === 1) {
        fetchCompletedProjects();
      }
    }, [index])
  );

  const fetchActiveProjects = async () => {
    let projectStatus = "TODO";
    try {
      const response = await fetch(
        `http://16.16.91.39:8080/api/v1/project/active/${projectStatus}`
      );
      const result = await response.json();
      if (result.status === 200) {
        const projects = result.payload[0];
        const formattedProjects = projects.map((p) => {
          const taskCountMap = p.taskCount || {};
          const totalTasks = Object.values(taskCountMap).reduce(
            (sum, count) => sum + count,
            0
          );
          const completedTasks = taskCountMap["COMPLETED"] || 0;
          const progress =
            totalTasks > 0
              ? Math.round((completedTasks / totalTasks) * 100)
              : 0;
          const progressColor =
            progress === 100 ? Colors.greenColor : Colors.darkBlueColor;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const endDate = new Date(p.endDate);
          endDate.setHours(0, 0, 0, 0);
          let deadlineText = null;
          let deadlineColor = null;
          if (endDate < today) {
            deadlineText = " ⚠️ Due date has passed";
            deadlineColor = Colors.redColor;
          } else if (endDate.getTime() === today.getTime()) {
            deadlineText = "⏰ Due date is today";
            deadlineColor = Colors.darkGreenColor;
          }
          return {
            id: p.projectId,
            title: p.name,
            date: new Date(p.endDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            startDate: new Date(p.startDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            taskCount: `${totalTasks} task${totalTasks > 1 ? "s" : ""}`,
            progress: progress,
            fill: progressColor,
            unfill: "rgba(218, 152, 135, 0.16)",
            isDeadlinePassed: today >= endDate,
            deadlineText,
            deadlineColor,
          };
        });
        setactiveProjects(formattedProjects);
        setisLoading(false);
      } else {
        setactiveProjects([]);
        setisLoading(false);
      }
    } catch (error) {
      console.error("Error fetching active projects:", error);
    }
  };

  const fetchCompletedProjects = async () => {
    let projectStatus = "COMPLETED";
    try {
      const response = await fetch(
        `http://16.16.91.39:8080/api/v1/project/active/${projectStatus}`
      );
      const result = await response.json();
      if (result.status === 200) {
        const projects = result.payload[0];
        const colorValues = Object.values(Colors);
        const getRandomColor = () =>
          colorValues[Math.floor(Math.random() * colorValues.length)];
        const formattedProjects = projects.map((p) => {
          const taskCountMap = p.taskCount || {};
          const totalTasks = Object.values(taskCountMap).reduce(
            (sum, count) => sum + count,
            0
          );
          const completedTasks = taskCountMap["COMPLETED"] || 0;
          const progress =
            totalTasks > 0
              ? Math.round((completedTasks / totalTasks) * 100)
              : 0;
          return {
            id: p.projectId,
            title: p.name,
            date: new Date(p.endDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            startDate: new Date(p.startDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            taskCount: `${totalTasks} task${totalTasks > 1 ? "s" : ""}`,
            progress: progress,
            fill: getRandomColor(),
            unfill: "rgba(218, 152, 135, 0.16)",
          };
        });
        setcompleteProjects(formattedProjects);
        setisLoading(false);
      } else {
        setcompleteProjects([]);
        setisLoading(false);
      }
    } catch (error) {
      console.error("Error fetching completed projects:", error);
    }
  };

  const deleteCompleteProject = ({ id }) => {
    const newData = completeProjects.filter((item) => item.id !== id);
    setcompleteProjects(newData);
  };

  const deleteActiveProject = ({ id }) => {
    const newData = activeProjects.filter((item) => item.id !== id);
    setactiveProjects(newData);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bodyBackColor }}>
      {header()}
      {projectAndTaskInfo()}
      {tabBarInfo()}
      {addButton()}
      {loadingDialog()}
    </View>
  );

  function loadingDialog() {
    return (
      <Modal animationType="fade" transparent={true} visible={isLoading}>
        <TouchableOpacity
          activeOpacity={1}
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <View style={{ justifyContent: "center", flex: 1 }}>
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {}}
              style={styles.dialogStyle}
            >
              <View style={{ ...CommonStyles.center }}>
                <Circle
                  size={50}
                  color={Colors.primaryColor}
                  style={{ marginTop: Sizes.fixPadding - 5.0 }}
                />
                <Text
                  style={{
                    ...Fonts.primaryColor20Medium,
                    marginTop: Sizes.fixPadding + 2.0,
                  }}
                >
                  Please wait
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  }

  function header() {
    return (
      <View style={{ backgroundColor: Colors.primaryColor }}>
        <ImageBackground
          source={require("../../assets/images/top_image2.png")}
          style={{ width: "100%" }}
          tintColor="rgba(241, 183,255,0.8)"
        >
          <SafeAreaView />
          <View style={styles.headerWrapStyle}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ ...Fonts.whiteColor22SemiBold }}>
                Project
              </Text>
              <Text
                numberOfLines={1}
                style={{ ...Fonts.whiteColor16Medium, opacity: 0.8 }}
              >
                View all projects
              </Text>
            </View>
            <Image
              source={require("../../assets/images/women_working.png")}
              style={{ width: 95, height: 95.0 }}
            />
          </View>
        </ImageBackground>
      </View>
    );
  }

  function projectAndTaskInfo() {
    return (
      <View
        style={{
          ...CommonStyles.rowAlignCenter,
          margin: Sizes.fixPadding * 2.0,
        }}
      >
        <View
          style={{ ...styles.projectAndTaskBox, marginRight: Sizes.fixPadding }}
        >
          <View style={styles.projectAndTaskIconWrapper}>
            <Ionicons
              name="document-outline"
              color={Colors.whiteColor}
              size={20}
            />
          </View>
          {/* <View style={{ flex: 1, marginLeft: Sizes.fixPadding }}>
            <Text numberOfLines={1} style={{ ...Fonts.blackColor16Medium }}>
              Total project
            </Text>
            <Text numberOfLines={1} style={{ ...Fonts.grayColor14Medium }}>
              15 Project
            </Text>
          </View> */}
        </View>
        <View
          style={{ ...styles.projectAndTaskBox, marginLeft: Sizes.fixPadding }}
        >
          <View style={styles.projectAndTaskIconWrapper}>
            <MaterialIcons
              name="list-alt"
              color={Colors.whiteColor}
              size={20}
            />
          </View>
          {/* <View style={{ flex: 1, marginLeft: Sizes.fixPadding }}>
            <Text numberOfLines={1} style={{ ...Fonts.blackColor16Medium }}>
              Task done
            </Text>
            <Text numberOfLines={1} style={{ ...Fonts.grayColor14Medium }}>
              25% task done
            </Text>
          </View> */}
        </View>
      </View>
    );
  }

  function tabBarInfo() {
    const routes = [
      { key: "first", title: "Active" },
      { key: "second", title: "Completed" },
    ];

    const renderScene = ({ route }) => {
      switch (route.key) {
        case "first":
          return (
            <Active navigation={navigation} activeProjects={activeProjects} />
          );
        case "second":
          return (
            <Complete
              navigation={navigation}
              completeProjects={completeProjects}
            />
          );
      }
    };

    return (
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        renderTabBar={(props) => (
          <TabBar
            {...props}
            indicatorStyle={{ height: 0 }}
            style={{ backgroundColor: "#EDEDED", elevation: 0 }}
            pressColor={Colors.bodyBackColor}
            renderLabel={({ route, focused }) => (
              <Text
                numberOfLines={1}
                style={
                  focused
                    ? { ...Fonts.primaryColor16SemiBold }
                    : { ...Fonts.grayColor16SemiBold }
                }
              >
                {route.title}
              </Text>
            )}
          />
        )}
      />
    );
  }

  function addButton() {
    return (
      <View style={styles.addButtonOuterCircle}>
        <Touchable
          onPress={() => {
            navigation.push("AddNew", { from: "project" });
          }}
          style={styles.addButtonInnerCircle}
        >
          <MaterialIcons name="add" size={33} color={Colors.whiteColor} />
        </Touchable>
      </View>
    );
  }
};

// -------------------- Active & Complete Components --------------------
const Active = (props) => {
  const renderItem = ({ item }) => (
    <Touchable
      onPress={() => {
        props.navigation.push("ProjectDetail", { item, category: "active" });
      }}
      style={styles.taskCard}
    >
      <View style={styles.taskCardDivider} />
      <View style={{ flex: 1, margin: Sizes.fixPadding }}>
        <View style={{ ...CommonStyles.rowAlignCenter }}>
          <View style={{ flex: 1, marginRight: Sizes.fixPadding }}>
            <Text numberOfLines={1} style={{ ...Fonts.blackColor16Medium }}>
              {item.title}
            </Text>
            {item?.isDeadlinePassed && (
              <Text
                style={{
                  color: item?.deadlineColor,
                  marginTop: 4,
                  fontSize: 12,
                }}
              >
                {item?.deadlineText}
              </Text>
            )}
            <View
              style={{
                ...CommonStyles.rowAlignCenter,
                marginTop: Sizes.fixPadding - 5.0,
              }}
            >
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="calendar-today"
                  color={Colors.grayColor}
                  size={14}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    color: item?.isDeadlinePassed
                      ? item.deadlineColor
                      : Fonts.grayColor12SemiBold.color,
                    fontSize: Fonts.grayColor12SemiBold.fontSize,
                    fontWeight: Fonts.grayColor12SemiBold.fontWeight,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.startDate}
                </Text>
              </View>
              <View style={styles.dateAndTaskDivider} />
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="calendar-today"
                  color={Colors.grayColor}
                  size={14}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    color: item?.isDeadlinePassed
                      ? item.deadlineColor
                      : Fonts.grayColor12SemiBold.color,
                    fontSize: Fonts.grayColor12SemiBold.fontSize,
                    fontWeight: Fonts.grayColor12SemiBold.fontWeight,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.date}
                </Text>
              </View>
              <View style={styles.dateAndTaskDivider} />
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="list-alt"
                  color={Colors.grayColor}
                  size={16}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    ...Fonts.grayColor12SemiBold,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.taskCount}
                </Text>
                <Touchable
                  onPress={() => {
                    props.navigation.push("AddNew", {
                      from: "project",
                      mode: "edit",
                      project: item,
                    });
                  }}
                >
                  <MaterialIcons
                    name="edit"
                    size={22}
                    color={Colors.primaryColor}
                  />
                </Touchable>
              </View>
            </View>
          </View>
        </View>
        <View
          style={{
            ...CommonStyles.rowAlignCenter,
            marginTop: Sizes.fixPadding,
          }}
        >
          <View style={{ flex: 1 }}>
            <Progress.Bar
              progress={item.progress / 100}
              width={null}
              height={4}
              color={item.fill}
              unfilledColor={item.unfill}
              borderWidth={0}
            />
          </View>
          <Text style={{ color: item.fill, ...styles.progressTextStyle }}>
            {item.progress}%
          </Text>
        </View>
      </View>
    </Touchable>
  );
  return (
    <View style={{ flex: 1 }}>
      {props.activeProjects.length === 0 ? (
        noDataInfo()
      ) : (
        <FlatList
          data={props.activeProjects}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: Sizes.fixPadding * 2.0 }}
        />
      )}
    </View>
  );

  function noDataInfo() {
    return (
      <View style={{ flex: 1, ...CommonStyles.center }}>
        <Image
          source={require("../../assets/images/icons/folder.png")}
          style={{ width: 55.0, height: 55.0, resizeMode: "contain" }}
        />
        <Text style={{ ...Fonts.grayColor16Medium }}>Empty project list</Text>
      </View>
    );
  }
};

const Complete = (props) => {
  const renderItem = ({ item }) => (
    <Touchable
      onPress={() => {
        props.navigation.push("ProjectDetail", { item, category: "complete" });
      }}
      style={styles.taskCard}
    >
      <View style={styles.taskCardDivider} />
      <View style={{ flex: 1, margin: Sizes.fixPadding }}>
        <View style={{ ...CommonStyles.rowAlignCenter }}>
          <View style={{ flex: 1, marginRight: Sizes.fixPadding }}>
            <Text numberOfLines={1} style={{ ...Fonts.blackColor16Medium }}>
              {item.title}
            </Text>
            <View
              style={{
                ...CommonStyles.rowAlignCenter,
                marginTop: Sizes.fixPadding - 5.0,
              }}
            >
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="calendar-today"
                  color={Colors.grayColor}
                  size={14}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    ...Fonts.grayColor12SemiBold,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.startDate}
                </Text>
              </View>
              <View style={styles.dateAndTaskDivider} />
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="calendar-today"
                  color={Colors.grayColor}
                  size={14}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    ...Fonts.grayColor12SemiBold,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.date}
                </Text>
              </View>
              <View style={styles.dateAndTaskDivider} />
              <View style={{ flexDirection: "row", flex: 1 }}>
                <MaterialIcons
                  name="list-alt"
                  color={Colors.grayColor}
                  size={16}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    ...Fonts.grayColor12SemiBold,
                    marginLeft: Sizes.fixPadding - 5.0,
                  }}
                >
                  {item.taskCount}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View
          style={{
            ...CommonStyles.rowAlignCenter,
            marginTop: Sizes.fixPadding,
          }}
        >
          <View style={{ flex: 1 }}>
            <Progress.Bar
              progress={item.progress / 100}
              width={null}
              height={4}
              color={item.fill}
              unfilledColor={item.unfill}
              borderWidth={0}
            />
          </View>
          <Text style={{ color: item.fill, ...styles.progressTextStyle }}>
            {item.progress}%
          </Text>
        </View>
      </View>
    </Touchable>
  );
  return (
    <View style={{ flex: 1 }}>
      {props.completeProjects.length === 0 ? (
        noDataInfo()
      ) : (
        <FlatList
          data={props.completeProjects}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: Sizes.fixPadding * 2.0 }}
        />
      )}
    </View>
  );

  function noDataInfo() {
    return (
      <View style={{ flex: 1, ...CommonStyles.center }}>
        <Image
          source={require("../../assets/images/icons/folder.png")}
          style={{ width: 55.0, height: 55.0, resizeMode: "contain" }}
        />
        <Text style={{ ...Fonts.grayColor16Medium }}>Empty project list</Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  headerWrapStyle: {
    flexDirection: "row",
    alignItems: "center",
    margin: Sizes.fixPadding * 2.0,
  },
  projectAndTaskBox: {
    flexDirection: "row",
    backgroundColor: Colors.whiteColor,
    padding: Sizes.fixPadding,
    borderRadius: Sizes.fixPadding,
    flex: 1,
    alignItems: "center",
    elevation: 1,
  },
  projectAndTaskIconWrapper: {
    backgroundColor: Colors.primaryColor,
    borderRadius: Sizes.fixPadding,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonOuterCircle: {
    position: "absolute",
    bottom: 25,
    right: 25,
    borderRadius: 50,
    width: 55,
    height: 55,
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonInnerCircle: {
    borderRadius: 50,
    width: 50,
    height: 50,
    backgroundColor: Colors.primaryColor,
    justifyContent: "center",
    alignItems: "center",
  },
  taskCard: {
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding,
    marginHorizontal: Sizes.fixPadding * 2,
    marginBottom: Sizes.fixPadding,
    flexDirection: "row",
    padding: Sizes.fixPadding,
  },
  taskCardDivider: {
    width: 5,
    backgroundColor: Colors.primaryColor,
    borderRadius: Sizes.fixPadding,
  },
  dateAndTaskDivider: {
    width: 1,
    backgroundColor: Colors.grayColor,
    marginHorizontal: Sizes.fixPadding - 10,
  },
  progressTextStyle: {
    fontSize: 12,
    marginLeft: Sizes.fixPadding - 5,
  },
  dialogStyle: {
    marginHorizontal: Sizes.fixPadding * 2,
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding * 2,
  },
});

export default ProjectScreen;
