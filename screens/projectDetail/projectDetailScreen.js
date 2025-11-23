import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ImageBackground,
  Platform,
  StatusBar,
  FlatList,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import React, {
  useRef,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Colors,
  Fonts,
  Sizes,
  FontFamily,
  CommonStyles,
} from "../../constants/styles";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Touchable } from "../../components/touchable";
import * as Progress from "react-native-progress";
import { TabView, TabBar } from "react-native-tab-view";
import TaskDeleteDialog from "../../components/taskDeleteDialog";
import { Menu, MenuItem } from "react-native-material-menu";
import TaskCompleteDialog from "../../components/taskCompleteDialog";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Dialog,
  Toast,
} from "react-native-alert-notification";
import { useFocusEffect } from "@react-navigation/native";

// const optionsList = ['Delete project', 'Share project', 'Copy link', 'Complete Project'];

const attachFilesList = [
  {
    id: "1",
    image: require("../../assets/images/files/file1.png"),
    name: "Lorem2.jpeg",
    size: "56.56 KB",
    date: "04 oct",
  },
  {
    id: "2",
    image: require("../../assets/images/files/file2.png"),
    name: "Lorem2.jpeg",
    size: "56.56 KB",
    date: "04 oct",
  },
  {
    id: "3",
    image: require("../../assets/images/files/file3.png"),
    name: "Lorem2.jpeg",
    size: "56.56 KB",
    date: "04 oct",
  },
];

const teamsList = [
  {
    id: "1",
    image: require("../../assets/images/users/user3.png"),
    name: "Jenny Wilson",
    profession: "Designer",
  },
  {
    id: "2",
    image: require("../../assets/images/users/user2.png"),
    name: "Esther Howard",
    profession: "Back-end developer",
  },
  {
    id: "3",
    image: require("../../assets/images/users/user4.png"),
    name: "Brooklyn Simmons",
    profession: "Back-end developer",
  },
  {
    id: "4",
    image: require("../../assets/images/users/user5.png"),
    name: "Cameron Williamson",
    profession: "flutter develpoer",
  },
];

const ProjectDetailScreen = ({ navigation, route }) => {
  const item = route.params.item;
  console.warn("item");
  console.warn(item);
  useEffect(() => {
    if (route.params?.members) {
      setteamMembers([...teamMembers, ...route.params.members]);
    }
  }, [route.params?.members]);

  const updateStatus = async (projectId, status) => {
    try {
      // console.log("Calling:", `${API_URL}/project/updateStatus/${projectId}/${status}`);

      const response = await fetch(
        `http://16.16.91.39:8080/api/v1/project/updateStatus/${projectId}/${status}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (result.status === 200) {
        // Alert.alert("✅ Success", "Project status updated successfully!");
        Dialog.show({
          type: ALERT_TYPE.SUCCESS,
          title: "Success",
          textBody: "Project  has been completed Successfully.",
          button: "Close",
          autoClose: 2000, // auto-close after 3 seconds
          closeOnOverlayTap: true,
        });
      } else {
        Alert.alert("⚠️ Failed", result.errorMessages?.[0] || "Update failed");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      Alert.alert("❌ Error", "Could not update status");
    }
  };

  const category = route.params.category;
  //  let optionsList;

  // const optionsList = useMemo(() => {
  //   const fullOptions = [
  //     "Delete project",
  //     "Share project",
  //     "Copy link",
  //     "Complete Project",
  //   ];

  //   if (category === "complete") {
  //     // Remove 'Complete Project' for completed projects
  //     return fullOptions.filter((option) => option !== "Complete Project");
  //   }
  //   return fullOptions; // Show all options for active projects
  // }, [category]);

  const [index, setIndex] = useState(0);
  const routes = [
    { key: "first", title: "All tasks" },
    // { key: "second", title: "File" },
    // { key: "third", title: "Team" },
    { key: "forth", title: "Dispute Records" },
  ];
  const [showDeleteDialog, setshowDeleteDialog] = useState(false);
  const [showCompleteDialog, setshowCompleteDialog] = useState(false);
  const [showMenu, setshowMenu] = useState(false);
  const [teamMembers, setteamMembers] = useState(teamsList);

  return (
    <AlertNotificationRoot>
      <KeyboardAvoidingView
        behavior={Platform.OS == "ios" ? "height" : null}
        style={{ flex: 1, backgroundColor: Colors.bodyBackColor }}
      >
        {header()}
        {projectDetail()}
        {tabBarInfo()}
        {deleteDialog()}
        {completeDialog()}
      </KeyboardAvoidingView>
    </AlertNotificationRoot>
  );

  function deleteDialog() {
    return (
      <TaskDeleteDialog
        visible={showDeleteDialog}
        setVisible={() => {
          setshowDeleteDialog(false);
        }}
        message="Are you sure you want to delete this project"
        onDelete={() => {
          setshowDeleteDialog(false);
          navigation.navigate({
            name: "Project",
            params: { id: item.id, category: category },
            merge: true,
          });
        }}
      />
    );
  }

  function completeDialog() {
    return (
      <TaskCompleteDialog
        visible={showCompleteDialog}
        setVisible={() => {
          setshowCompleteDialog(false);
        }}
        message="Are you sure you want to complete this project"
        onDelete={() => {
          console.warn("dddddddd");
          setshowCompleteDialog(false);

          updateStatus(item.id, "COMPLETED");
          // navigation.navigate({
          //   name: "Project",
          //   params: { id: item.id, category: category },
          //   merge: true,
          // });
        }}
      />
    );
  }

  function tabBarInfo() {
    const renderScene = ({ route }) => {
      switch (route.key) {
        case "first":
          return <AllTasks navigation={navigation} item={item} />;
        case "second":
          return <Files />;
        case "third":
          return <Teams navigation={navigation} teamMembers={teamMembers} />;
        case "forth":
          return <Comments navigation={navigation} item={item} />;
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
            style={{
              backgroundColor: "#EDEDED",
              elevation: 0,
            }}
            pressColor={Colors.bodyBackColor}
            renderLabel={({ route, focused }) => (
              <Text
                numberOfLines={1}
                style={{
                  ...(focused
                    ? { ...Fonts.primaryColor16SemiBold }
                    : { ...Fonts.grayColor16SemiBold }),
                }}
              >
                {route.title}
              </Text>
            )}
          />
        )}
      />
    );
  }

  function projectDetail() {
    return (
      <View style={{ ...CommonStyles.center, margin: Sizes.fixPadding * 2.0 }}>
        {category == "complete" ? (
          <View style={{ ...styles.doneCircle, borderColor: item.fill }}>
            <MaterialIcons name="done" color={item.fill} size={40} />
          </View>
        ) : (
          <Progress.Circle
            size={70}
            progress={item.progress / 100}
            unfilledColor={item.unfill}
            color={item.fill}
            borderWidth={0}
            thickness={7}
            formatText={(progress) => `${item.progress}%`}
            showsText={true}
            textStyle={{
              fontSize: 16.0,
              fontFamily: FontFamily.medium,
              color: Colors.blackColor,
            }}
          />
        )}
        <View style={{ marginTop: Sizes.fixPadding + 5.0 }}>
          <Text style={{ textAlign: "center", ...Fonts.blackColor18SemiBold }}>
            {item.title}
          </Text>
          <Text style={{ textAlign: "center", ...Fonts.grayColor14Medium }}>
            Starting date : {item?.startDate}
          </Text>
          <Text style={{ textAlign: "center", ...Fonts.grayColor14Medium }}>
            Ending date : {item?.date}
          </Text>
        </View>
      </View>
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
          <View style={styles.headerWrapStyle}>
            <Touchable
              onPress={() => {
                navigation.pop();
              }}
            >
              <MaterialIcons
                name="arrow-back"
                size={24}
                color={Colors.whiteColor}
              />
            </Touchable>
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                marginHorizontal: Sizes.fixPadding,
                ...Fonts.whiteColor18SemiBold,
              }}
            >
              Project detail
            </Text>
            <Menu
              visible={showMenu}
              anchor={
                <Ionicons
                  name="ellipsis-vertical"
                  color={Colors.whiteColor}
                  size={20}
                  onPress={() => {
                    setshowMenu(true);
                  }}
                />
              }
              onRequestClose={() => {
                setshowMenu(false);
              }}
            >
              <View
                style={{
                  paddingTop: Sizes.fixPadding - 5.0,
                  borderRadius: Sizes.fixPadding,
                }}
              >
                {/* {optionsList.map((option, index) => (
                  <MenuItem
                    key={`${index}`}
                    textStyle={{ ...Fonts.blackColor16Medium }}
                    onPress={() => {
                      if (index == 0) {
                        Platform.OS == "ios"
                          ? setTimeout(() => {
                              setshowDeleteDialog(true);
                            }, 400)
                          : setshowDeleteDialog(true);
                      }

                      if (index == 3) {
                        Platform.OS == "ios"
                          ? setTimeout(() => {
                              setshowCompleteDialog(true);
                            }, 400)
                          : setshowCompleteDialog(true);
                      }
                      setshowMenu(false);
                    }}
                  >
                    {option}
                  </MenuItem>
                ))} */}
              </View>
            </Menu>
          </View>
        </ImageBackground>
      </View>
    );
  }
};

const Comments = (props) => {
  const [dataList, setdataList] = useState([]);
  const { item } = props;
  console.warn("Comeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeents");
  console.log(item);
  useFocusEffect(
    useCallback(() => {
      const fetchAllissues = async () => {
        console.warn("fetch issues");

        try {
          const response = await fetch(
            `http://16.16.91.39:8080/api/v1/issue/project/${item.id}`
          );
          const result = await response.json();
          console.log("all issues");
          console.log(result.payload[0]);
          setdataList(result.payload[0]);
          if (result.status === 200) {
            // handle success
          }
        } catch (error) {
          console.error("Error fetching active projects:", error);
        }
      };

      fetchAllissues();
    }, [])
  );
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {totalAndAddInfo(dataList?.length, item)}
        {/* {commentTitle()} */}
        {comments(dataList, item)}
      </ScrollView>
      {/* {typeComment()} */}
    </View>
  );
  function totalAndAddInfo(size, project) {
    return (
      <View
        style={{
          ...CommonStyles.rowAlignCenter,
          margin: Sizes.fixPadding * 2.0,
        }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 1, ...Fonts.blackColor16Medium }}
        >
          Total {size == null ? 0 : size} issues
        </Text>
        <Touchable
          onPress={() => {
            props.navigation.push("AddNewIssue", { projectId: project });
          }}
          style={{ ...CommonStyles.rowAlignCenter }}
        >
          <View style={styles.addIconOuterCircle}>
            <View style={styles.addIconinnerCircle}>
              <MaterialIcons name="add" color={Colors.whiteColor} size={12} />
            </View>
          </View>
          <Text
            style={{
              ...Fonts.primaryColor14Medium,
              marginLeft: Sizes.fixPadding - 5.0,
            }}
          >
            Add new
          </Text>
        </Touchable>
      </View>
    );
  }
  function typeComment() {
    const fieldRef = useRef();
    return (
      <View style={styles.addCommentBox}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            fieldRef.current.focus();
          }}
          style={styles.attachmentIconWrapper}
        >
          <MaterialIcons
            name="attach-file"
            size={20}
            color={Colors.grayColor}
            style={{ transform: [{ rotate: "50deg" }] }}
          />
        </TouchableOpacity>
        <TextInput
          ref={fieldRef}
          placeholder="Write comment.."
          style={{
            ...Fonts.blackColor14Medium,
            flex: 1,
            marginHorizontal: Sizes.fixPadding + 5.0,
          }}
          placeholderTextColor={Colors.grayColor}
          cursorColor={Colors.primaryColor}
          selectionColor={Colors.primaryColor}
        />
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            fieldRef.current.clear();
          }}
          style={styles.sendIconWrapper}
        >
          <MaterialIcons name="send" size={20} color={Colors.primaryColor} />
        </TouchableOpacity>
      </View>
    );
  }

  function comments(data, project) {
    console.log("dataaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    console.log(data);
    const formatDate = (dateString) => {
      if (!dateString) return "";
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };
    const renderItem = ({ item }) => (
      <View style={styles.commentCard}>
        {/* Top row: Date (left) + Icons (right) */}
        <View
          style={{
            ...CommonStyles.rowAlignCenter,
            justifyContent: "space-between",
          }}
        >
          <Text style={{ ...Fonts.grayColor14Medium }}>
            {formatDate(item.createdTime)}
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => {
                console.log("Comment on:", item.issueId);
                props.navigation.navigate("AddNewComment", {
                  issue: item,
                  project: project,
                });
              }}
              style={{ marginHorizontal: 6 }}
            >
              <MaterialIcons
                name="comment"
                size={20}
                color={Colors.primaryColor}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                console.log("Edit issue:", item.issueId);
                props.navigation.navigate("AddNewIssue", {
                  issue: item,
                  projectId: project,
                });
              }}
            >
              <MaterialIcons
                name="edit"
                size={20}
                color={Colors.primaryColor}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        <Text
          style={{ ...Fonts.grayColor14Medium, marginTop: Sizes.fixPadding }}
        >
          {item.description}
        </Text>
        <View style={{ width: "100%" }}>
          <Text
            style={{
              ...Fonts.blackColor14Medium,
              marginTop: Sizes.fixPadding,
              flexWrap: "wrap", // allow wrapping
              width: "100%", // full container width
            }}
          >
            {item.issueCategory +
              " - " +
              item.pathogen?.name +
              " - " +
              item?.subCategory?.name +
              " - " +
              item?.scm?.name}
          </Text>
        </View>
      </View>
    );

    return (
      <FlatList
        data={data}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: Sizes.fixPadding - 5.0 }}
        scrollEnabled={false}
      />
    );
  }
};

const Teams = (props) => {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {memberAndInviteInfo()}
        {teamsInfo()}
      </ScrollView>
    </View>
  );

  function teamsInfo() {
    const renderItem = ({ item }) => (
      <View style={styles.teamCard}>
        <Image
          source={item.image}
          style={{ width: 50.0, height: 50.0, borderRadius: 25.0 }}
        />
        <View style={{ flex: 1, marginLeft: Sizes.fixPadding }}>
          <Text numberOfLines={1} style={{ ...Fonts.blackColor15Medium }}>
            {item.name}
          </Text>
          <Text numberOfLines={1} style={{ ...Fonts.grayColor14Medium }}>
            {item.profession}
          </Text>
        </View>
      </View>
    );
    return (
      <FlatList
        data={props.teamMembers}
        renderItem={renderItem}
        keyExtractor={(item, index) => `team${index}${item.id}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: Sizes.fixPadding - 5.0 }}
        scrollEnabled={false}
      />
    );
  }

  function memberAndInviteInfo() {
    return (
      <View
        style={{
          ...CommonStyles.rowAlignCenter,
          margin: Sizes.fixPadding * 2.0,
        }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 1, ...Fonts.blackColor16Medium }}
        >
          Team member({props.teamMembers.length})
        </Text>
        <Touchable
          onPress={() => {
            props.navigation.push("InviteMember", {
              memberFor: "project",
              inviteFor: "team",
            });
          }}
          style={{ ...CommonStyles.rowAlignCenter }}
        >
          <View style={styles.addIconOuterCircle}>
            <View style={styles.addIconinnerCircle}>
              <MaterialIcons name="add" color={Colors.whiteColor} size={12} />
            </View>
          </View>
          <Text
            style={{
              ...Fonts.primaryColor14Medium,
              marginLeft: Sizes.fixPadding - 5.0,
            }}
          >
            Invite member
          </Text>
        </Touchable>
      </View>
    );
  }
};

const Files = () => {
  const attachmentOptions = ["Copy link", "Delete file", "Share link"];
  const [showMenu, setshowMenu] = useState(false);
  const [selectedItemId, setselectedItemId] = useState();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {attachmentAndNewInfo()}
        {attachments()}
      </ScrollView>
    </View>
  );

  function attachments() {
    const renderItem = ({ item }) => (
      <View style={styles.attachmentCard}>
        <Image source={item.image} style={{ width: 92.0, height: 57.0 }} />
        <View style={{ flex: 1, marginHorizontal: Sizes.fixPadding + 2.0 }}>
          <Text style={{ ...Fonts.blackColor15Medium }}>{item.name}</Text>
          <Text style={{ ...Fonts.grayColor14Medium }}>
            {item.size} - {item.date}
          </Text>
        </View>
        <Menu
          visible={selectedItemId == item.id ? showMenu : false}
          anchor={
            <Ionicons
              name="ellipsis-vertical"
              color={Colors.grayColor}
              size={18}
              onPress={() => {
                setselectedItemId(item.id);
                setshowMenu(true);
              }}
            />
          }
          onRequestClose={() => {
            setshowMenu(false);
          }}
        >
          <View
            style={{
              paddingTop: Sizes.fixPadding - 5.0,
              borderRadius: Sizes.fixPadding,
            }}
          >
            {attachmentOptions.map((option, index) => (
              <MenuItem
                key={`${index}`}
                textStyle={{ ...Fonts.blackColor16Medium }}
                onPress={() => {
                  setshowMenu(false);
                }}
              >
                {option}
              </MenuItem>
            ))}
          </View>
        </Menu>
      </View>
    );
    return (
      <FlatList
        data={attachFilesList}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        contentContainerStyle={{ paddingTop: Sizes.fixPadding - 5.0 }}
      />
    );
  }

  function attachmentAndNewInfo() {
    return (
      <View
        style={{
          ...CommonStyles.rowAlignCenter,
          margin: Sizes.fixPadding * 2.0,
        }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 1, ...Fonts.blackColor16Medium }}
        >
          Attachment (3 file)
        </Text>
        <View style={{ ...CommonStyles.rowAlignCenter }}>
          <View style={styles.addIconOuterCircle}>
            <View style={styles.addIconinnerCircle}>
              <MaterialIcons name="add" color={Colors.whiteColor} size={12} />
            </View>
          </View>
          <Text
            style={{
              ...Fonts.primaryColor14Medium,
              marginLeft: Sizes.fixPadding - 5.0,
            }}
          >
            Attach new
          </Text>
        </View>
      </View>
    );
  }
};

const AllTasks = (props) => {
  const { navigation, item } = props;
  const [selctedItemId, setselctedItemId] = useState();
  const [showMenu, setshowMenu] = useState(false);
  const [showDeleteDialog, setshowDeleteDialog] = useState(false);
  const [tasks, settasks] = useState([]);
  // const optionsList = ["Delete task", "Share task", "Copy link"];

  const CircleColors = {
    primaryColor: "#9672FB",

    purpleColor: "#A28FD8",
    greenColor: "#39BDA8",
    pitchColor: "#FC8C8C",
    pinkColor: "#D88CFC",
    woodenColor: "#DA9887",
    // lightWoodenColor: '#E5D3C4',
    parrotColor: "#66C390",
    // lightParrotColor: '#BADACA',
    tomatoColor: "#E5716E",
    // lightTomatoColor: '#DFB3B5',
    blueColor: "#6982E0",
    // lightBlueColor: '#DAE2E8',
    yellowColor: "#D3BD46",
    // lightYellowColor: '#DAE2E8',
    darkBlueColor: "#1E4799",
    darkGreenColor: "#1E996D",
    redColor: "#EF1717",
  };
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      const fetchActiveProjects = async () => {
        console.warn("fetch kkkk");
        let id = item?.id;
        console.warn("id:" + id);
        try {
          const response = await fetch(
            `http://16.16.91.39:8080/api/v1/task/${id}`
          );
          const result = await response.json();

          if (result.status === 200) {
            const projects = result.payload[0]; // actual list from backend
            console.warn("awa:" + projects.length);
            console.warn(projects);

            const colorValues = Object.values(CircleColors);

            // Function to pick a random color
            function getRandomColor() {
              const index = Math.floor(Math.random() * colorValues.length);
              return colorValues[index];
            }

            const formattedProjects = projects.map((p) => {
              // normalize today
              const today = new Date();
              today.setHours(0, 0, 0, 0);

              const endDate = new Date(p.endDate);
              endDate.setHours(0, 0, 0, 0);

              let deadlineText = null;
              let deadlineColor = Colors.grayColor; // default
              let deadlinePriority = 2;

              if (endDate < today) {
                deadlineText = "⚠️ Due date has passed";
                deadlineColor = Colors.redColor;
                deadlinePriority = 0;
              } else if (endDate.getTime() === today.getTime()) {
                deadlineText = "⏰ Due date is today";
                deadlineColor = Colors.darkGreenColor;
                deadlinePriority = 1; // 👈 second priority
              } else {
                deadlineText = "On Track"; // optional
                deadlineColor = Colors.grayColor;
                deadlinePriority = 2; // 👈 lowest priority
              }
              const isDeadlinePassed = today >= endDate;
              return {
                id: p.taskId,
                title: p.name,
                description: p.taskStatus,
                taskStatus: p.taskStatus,
                progress: p.taskStatus === "COMPLETED" ? 1 : 0,
                date: new Date(p.startDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                endDate: new Date(p.endDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
                fill: getRandomColor(),
                unfill: "rgba(218, 152, 135, 0.16)",
                isDeadlinePassed: isDeadlinePassed,
                deadlineText: deadlineText, // 👈 add text here
                deadlineColor: deadlineColor, // 👈 and color here
              };
            });

            // sort tasks by priority first, then by actual date
            // const sortedProjects = formattedProjects.sort((a, b) => {
            //   if (a.deadlinePriority !== b.deadlinePriority) {
            //     return a.deadlinePriority - b.deadlinePriority; // passed → today → future
            //   }
            //   return new Date(a.endDate) - new Date(b.endDate); // if same priority, sort by date
            // });

            settasks(formattedProjects);
          } else {
            settasks([]);
            console.warn(
              result.errorMessages?.[0] || "No active projects found"
            );
          }
        } catch (error) {
          console.error("Error fetching active projects:", error);
        }
      };

      fetchActiveProjects(); // refresh whenever screen is focused
    });

    return unsubscribe;
  }, [navigation, item]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {totalAndAddInfo()}
        {tasks.length == 0 ? noDataInfo() : dataInfo()}
      </ScrollView>
    </View>
  );

  function noDataInfo() {
    return (
      <View style={{ flex: 0.8, ...CommonStyles.center }}>
        <Image
          source={require("../../assets/images/icons/empty_task.png")}
          style={{ width: 53.0, height: 53.0, resizeMode: "contain" }}
        />
        <Text
          style={{
            ...Fonts.grayColor16Medium,
            marginTop: Sizes.fixPadding - 5.0,
          }}
        >
          Empty task list
        </Text>
      </View>
    );
  }

  function dataInfo() {
    const renderItem = ({ item }) => {
      return (
        <View style={{ ...styles.taskCard }}>
          {
            <Progress.Circle
              size={42}
              progress={item.progress}
              unfilledColor={item.unfill}
              color={item.fill}
              borderWidth={0}
              thickness={4}
              formatText={(progress) => `${item.progress * 100}%`}
              showsText={true}
              textStyle={{
                fontSize: 12.0,
                fontFamily: FontFamily.medium,
                color: item.fill,
              }}
            />
          }
          <View style={{ flex: 1, marginHorizontal: Sizes.fixPadding + 5.0 }}>
            <Text numberOfLines={1} style={{ ...Fonts.blackColor16Medium }}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={{ ...Fonts.grayColor14Medium }}>
              {item.description}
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
          </View>
          {/* <View style={{ flexDirection: "row", flex: 1 }}>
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
          </View> */}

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
          <Touchable
            onPress={() => {
              props.navigation.push("AddNew", {
                from: "task",
                mode: "edit",
                project: item,
              });
            }}
            // style={{ marginHorizontal: }}
          >
            <MaterialIcons name="edit" size={22} color={Colors.primaryColor} />
          </Touchable>
          <Menu
            visible={selctedItemId == item.id ? showMenu : false}
            anchor={
              <Ionicons
                name="ellipsis-vertical"
                color={Colors.lightGrayColor}
                size={18}
                onPress={() => {
                  setselctedItemId(item.id);
                  setshowMenu(true);
                }}
              />
            }
            onRequestClose={() => {
              setshowMenu(false);
            }}
          >
            {/* <View
              style={{
                paddingTop: Sizes.fixPadding - 5.0,
                borderRadius: Sizes.fixPadding,
              }}
            >
              {optionsList.map((option, index) => (
                <MenuItem
                  key={`${index}`}
                  textStyle={{ ...Fonts.blackColor16Medium }}
                  onPress={() => {
                    if (index == 0) {
                      Platform.OS == "ios"
                        ? setTimeout(() => {
                            setshowDeleteDialog(true);
                          }, 350)
                        : setshowDeleteDialog(true);
                    }
                    setshowMenu(false);
                  }}
                >
                  {option}
                </MenuItem>
              ))}
            </View> */}
          </Menu>
        </View>
      );
    };

    return (
      <>
        <FlatList
          data={tasks}
          keyExtractor={(item) => `${item.id}`}
          renderItem={({ item }) => renderItem({ item })}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: Sizes.fixPadding - 5.0 }}
          scrollEnabled={false}
        />
        {deleteDialog()}
      </>
    );
  }

  function deleteDialog() {
    return (
      <TaskDeleteDialog
        visible={showDeleteDialog}
        setVisible={() => {
          setshowDeleteDialog(false);
        }}
        onDelete={() => {
          settasks(tasks.filter((item) => item.id !== selctedItemId));
        }}
      />
    );
  }

  function totalAndAddInfo() {
    return (
      <View
        style={{
          ...CommonStyles.rowAlignCenter,
          margin: Sizes.fixPadding * 2.0,
        }}
      >
        <Text
          numberOfLines={1}
          style={{ flex: 1, ...Fonts.blackColor16Medium }}
        >
          Total {tasks.length} task
        </Text>
        <Touchable
          onPress={() => {
            props.navigation.push("AddNew", { from: "task" });
          }}
          style={{ ...CommonStyles.rowAlignCenter }}
        >
          <View style={styles.addIconOuterCircle}>
            <View style={styles.addIconinnerCircle}>
              <MaterialIcons name="add" color={Colors.whiteColor} size={12} />
            </View>
          </View>
          <Text
            style={{
              ...Fonts.primaryColor14Medium,
              marginLeft: Sizes.fixPadding - 5.0,
            }}
          >
            Add new
          </Text>
        </Touchable>
      </View>
    );
  }
};

export default ProjectDetailScreen;

const styles = StyleSheet.create({
  headerWrapStyle: {
    ...CommonStyles.rowAlignCenter,
    paddingHorizontal: Sizes.fixPadding * 2.0,
    paddingTop:
      Platform.OS == "ios"
        ? Sizes.fixPadding * 6.0
        : StatusBar.currentHeight + Sizes.fixPadding * 1.5,
    paddingBottom: Sizes.fixPadding + 5.0,
  },
  doneCircle: {
    width: 70.0,
    height: 70.0,
    borderRadius: 35.0,
    borderWidth: 7.0,
    ...CommonStyles.center,
  },
  addIconOuterCircle: {
    backgroundColor: Colors.primaryColor,
    width: 16,
    height: 16,
    borderRadius: 8.0,
  },
  addIconinnerCircle: {
    width: 16.0,
    height: 16.0,
    borderRadius: 8.0,
    ...CommonStyles.center,
    backgroundColor: Colors.primaryColor,
    borderColor: "rgba(0, 0, 0, 0.1)",
    borderWidth: 2.0,
    ...CommonStyles.buttonShadow,
    shadowColor: Colors.blackColor,
    shadowOpacity: 0.25,
  },
  attachmentCard: {
    backgroundColor: Colors.whiteColor,
    ...CommonStyles.shadow,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding,
    marginHorizontal: Sizes.fixPadding * 2.0,
    marginBottom: Sizes.fixPadding * 2.0,
    ...CommonStyles.rowAlignCenter,
  },
  teamCard: {
    ...CommonStyles.rowAlignCenter,
    backgroundColor: Colors.whiteColor,
    ...CommonStyles.shadow,
    marginHorizontal: Sizes.fixPadding * 2.0,
    borderRadius: Sizes.fixPadding,
    paddingHorizontal: Sizes.fixPadding + 5.0,
    paddingVertical: Sizes.fixPadding,
    marginBottom: Sizes.fixPadding * 2.0,
  },
  attachImageStyle: {
    width: 50.0,
    height: 50.0,
    borderRadius: 5.0,
  },
  commentCard: {
    backgroundColor: Colors.whiteColor,
    ...CommonStyles.shadow,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding,
    marginHorizontal: Sizes.fixPadding * 2.0,
    marginBottom: Sizes.fixPadding * 2.0,
  },
  attachmentIconWrapper: {
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding - 5.0,
    width: 30.0,
    height: 30.0,
    ...CommonStyles.center,
    ...CommonStyles.shadow,
  },
  sendIconWrapper: {
    width: 40.0,
    height: 40.0,
    borderRadius: Sizes.fixPadding - 5.0,
    ...CommonStyles.center,
    ...CommonStyles.shadow,
    backgroundColor: "#FFFAFA",
  },
  addTaskInfoBox: {
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding,
    ...CommonStyles.shadow,
    padding: Sizes.fixPadding + 2.0,
    marginTop: Sizes.fixPadding,
  },
  addCommentBox: {
    backgroundColor: Colors.whiteColor,
    ...CommonStyles.shadow,
    ...CommonStyles.rowAlignCenter,
    paddingVertical: Sizes.fixPadding,
    paddingHorizontal: Sizes.fixPadding * 2.0,
    borderColor: "#ececec",
  },
  taskCard: {
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding,
    marginHorizontal: Sizes.fixPadding * 2.0,
    marginBottom: Sizes.fixPadding * 2.4,
    ...CommonStyles.shadow,
    ...CommonStyles.rowAlignCenter,
  },
});
