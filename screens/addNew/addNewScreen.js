import React, { useState, useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  View,
  Image,
  Alert,
  Platform,
  Switch,
} from "react-native";
import { Colors, Fonts, Sizes, CommonStyles } from "../../constants/styles";
import Header from "../../components/header";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Touchable } from "../../components/touchable";
import { Menu, MenuItem } from "react-native-material-menu";
import { Button } from "../../components/button";
import { Calendar } from "react-native-calendars";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as WebBrowser from "expo-web-browser";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import {
  ALERT_TYPE,
  AlertNotificationRoot,
  Dialog,
  Toast,
} from "react-native-alert-notification";
import { API_URL } from "@env";
import { Circle } from "react-native-animated-spinkit";
import { shareAsync } from "expo-sharing";

const AddNewScreen = ({ navigation, route }) => {
  const from = route.params.from;
  const mode = route.params.mode;
  const item = route.params.project;
  const todayDate = new Date().toLocaleDateString();

  const [taskName, setTaskName] = useState("");
  const [startingDate, setStartingDate] = useState("");
  const [endingDate, setEndingDate] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedProject, setSelectedProject] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [defaultDate, setDefaultDate] = useState(new Date().getDate());
  const [dateSelectionFor, setDateSelectionFor] = useState("");
  const [showAttachmentSheet, setShowAttachmentSheet] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [projectName, setprojectName] = useState("");
  const [isLoading, setisLoading] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);

  const initialValues = {
    taskName: "",
    projectName: "",
    startingDate: "",
    endingDate: "",
    selectedProject: null,
    selectedTeam: "",
    projectStatus: "TODO",
    taskStatus: "",
    status: true,
    description: "",
    priorityStatus: "MEDIUM",
  };

  const [loadValues, setLoadValues] = useState(null);

  // File opening function - FIXED VERSION
  const openFile = async (file) => {
    try {
      // console.log("Opening file:", file.name, "Type:", file.type);

      let fileUri = file.uri;

      // If it's a base64 file (saved attachment), save it to cache first
      if (fileUri.startsWith("data:")) {
        const base64Data = fileUri.split(",")[1];
        const fileName = file.name || `file_${Date.now()}`;
        fileUri = `${FileSystem.cacheDirectory}${fileName}`;

        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // console.log("Saved base64 file to:", fileUri);
      }

      // Check if sharing is available
      if (await Sharing.isAvailableAsync()) {
        // console.log("Sharing available, opening with shareAsync");
        await Sharing.shareAsync(fileUri, {
          mimeType: file.type,
          UTI: getUTIForFileType(file.type), // iOS only
        });
      } else {
        // Fallback - try to open in browser
        // console.log("Sharing not available, trying WebBrowser");
        await WebBrowser.openBrowserAsync(fileUri);
      }
    } catch (error) {
      console.error("Error opening file:", error);
      Alert.alert(
        "Cannot Open File",
        `Unable to open ${file.name}. Make sure you have an app installed that can handle this file type.`,
        [{ text: "OK" }]
      );
    }
  };

  // Helper function for iOS UTIs
  const getUTIForFileType = (mimeType) => {
    const utiMap = {
      "application/pdf": "com.adobe.pdf",
      "application/msword": "com.microsoft.word.doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        "org.openxmlformats.wordprocessingml.document",
      "application/vnd.ms-excel": "com.microsoft.excel.xls",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        "org.openxmlformats.spreadsheetml.sheet",
      "image/jpeg": "public.jpeg",
      "image/png": "public.png",
      "image/gif": "public.gif",
    };
    return utiMap[mimeType] || "public.data";
  };

  // FIXED downloadToCache function - handles both HTTP URLs and base64 data
  async function downloadToCache(fileUri, filename) {
    try {
      // If it's already a base64 data URI, just save it directly
      if (fileUri.startsWith("data:")) {
        const base64Data = fileUri.split(",")[1];
        const localUri = `${FileSystem.cacheDirectory}${filename}`;

        await FileSystem.writeAsStringAsync(localUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        // console.log("✅ Saved base64 file to:", localUri);
        return localUri;
      }
      // If it's an HTTP URL, download it
      else if (fileUri.startsWith("http")) {
        const localUri = `${FileSystem.cacheDirectory}${filename}`;
        const { uri } = await FileSystem.downloadAsync(fileUri, localUri);
        // console.log("✅ Downloaded HTTP file to:", uri);
        return uri;
      }
      // If it's already a local file path, return it as is
      else {
        // console.log("✅ Already local file:", fileUri);
        return fileUri;
      }
    } catch (error) {
      console.error("❌ Error in downloadToCache:", error);
      throw error;
    }
  }

  // FIXED downloadToGallery function
  const downloadToGallery = async (file) => {
    try {
      let fileUri = file.uri;

      // If it's a base64 file, save it to cache first
      if (fileUri.startsWith("data:")) {
        const base64Data = fileUri.split(",")[1];
        const localUri = `${FileSystem.cacheDirectory}${file.name}`;

        await FileSystem.writeAsStringAsync(localUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        fileUri = localUri;
      }

      if (Platform.OS === "ios") {
        // For iOS, use sharing
        await Sharing.shareAsync(fileUri, { mimeType: file.type });
      } else {
        // For Android, use Storage Access Framework
        const permissions =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

        if (permissions.granted) {
          const base64Data = await FileSystem.readAsStringAsync(fileUri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          const newUri =
            await FileSystem.StorageAccessFramework.createFileAsync(
              permissions.directoryUri,
              file.name,
              file.type
            );

          await FileSystem.writeAsStringAsync(newUri, base64Data, {
            encoding: FileSystem.EncodingType.Base64,
          });

          Alert.alert("Success", `${file.name} saved successfully!`);
        } else {
          Alert.alert(
            "Permission denied",
            "Cannot save file without permission."
          );
        }
      }
    } catch (err) {
      console.error("Download error:", err);
      Alert.alert("Error", "Failed to save file.");
    }
  };

  useEffect(() => {
    console.warn("called...");
    if (from === "task") {
      const fetchProjects = async () => {
        console.warn("calledeee...");
        try {
          const response = await fetch(
            "http://16.16.91.39:8080/api/v1/project/"
          );
          const result = await response.json();

          if (result.status === 200) {
            console.warn("Success");
            const projectNames = result.payload[0].map((item) => item.name);
            // console.warn(projectNames);
            setSelectedProject(result.payload[0]);
          } else {
            console.warn(result.errorMessages?.[0] || "No records found");
          }
        } catch (error) {
          console.error("Error fetching projects:", error);
        } finally {
          setisLoading(false);
        }
      };

      fetchProjects();
    }
  }, []);

  useEffect(() => {
    if (mode == "edit" && from == "project") {
      const fetchProjects = async () => {
        setisLoading(true);
        console.warn("get existing project...");
        try {
          const projectId = item?.id;
          const response = await fetch(
            `http://16.16.91.39:8080/api/v1/project/${projectId}`
          );
          const result = await response.json();

          if (result.status === 200) {
            console.warn("Success ooo");
            const values = result.payload[0];
            const formatDate = (dateStr) => {
              if (!dateStr) return "";
              const [year, month, day] = dateStr.split("-");
              return `${day}/${month}/${year}`;
            };

            const savedAttachments = (values.attachments || []).map(
              (att, index) => {
                const fileName =
                  att.imageOriginalName ||
                  att.filePath?.split(/[/\\]/).pop() ||
                  `file_${index}`;
                let uri = `data:${att.mimeType};base64,${att?.data}`;

                // console.warn("uri:" + uri);
                return {
                  name: fileName,
                  uri,
                  type: att.mimeType || "application/octet-stream",
                  saved: true,
                };
              }
            );

            const initialValues = {
              projectName: values?.name,
              startingDate: values?.startDate
                ? formatDate(values.startDate)
                : "",
              endingDate: values?.endDate ? formatDate(values.endDate) : "",
              projectStatus: values?.projectStatus,
              status: values?.status,
              selectedTeam: "",
              description: values?.description,
              priorityStatus: values?.priorityStatus,
            };

            setLoadValues(initialValues);
            setAttachments(savedAttachments);
            // console.warn(values?.teamMembers);

            const membersList = (values?.teamMembers || []).map((item) => ({
              id: item.id,
              name: item.name,
              profession: item.designation,
              selected: false,
              image: item.attachment
                ? `data:${item.attachment.mimeType};base64,${item.attachment.data}`
                : null,
            }));
            setSelectedMembers(membersList);
            setisLoading(false);
          } else {
            // console.warn(result.errorMessages?.[0] || "No records found");
          }
        } catch (error) {
          setisLoading(false);
          console.error("Error fetching projects:", error);
        } finally {
          // setisLoading(false);
        }
      };

      fetchProjects();
    }
  }, []);

  useEffect(() => {
    if (mode == "edit" && from == "task") {
      const fetchProjects = async () => {
        setisLoading(true);
        console.warn("get existing task...");
        try {
          const projectId = item?.id;
          const response = await fetch(
            `http://16.16.91.39:8080/api/v1/task/task/${projectId}`
          );
          const result = await response.json();

          if (result.status === 200) {
            console.warn("Success ooo");
            const values = result.payload[0];
            // console.warn(values);
            const formatDate = (dateStr) => {
              if (!dateStr) return "";
              const [year, month, day] = dateStr.split("-");
              return `${day}/${month}/${year}`;
            };

            const savedAttachments = (values.attachments || []).map(
              (att, index) => {
                const fileName =
                  att.imageOriginalName ||
                  att.filePath?.split(/[/\\]/).pop() ||
                  `file_${index}`;
                let uri = `data:${att.mimeType};base64,${att?.data}`;

                // console.warn("uri:" + uri);
                return {
                  name: fileName,
                  uri,
                  type: att.mimeType || "application/octet-stream",
                  saved: true,
                };
              }
            );

            const initialValues = {
              taskId: values?.taskId,
              taskName: values?.name,
              selectedProject: values?.project,
              startingDate: values?.startDate
                ? formatDate(values.startDate)
                : "",
              endingDate: values?.endDate ? formatDate(values.endDate) : "",
              projectStatus: values?.projectStatus,
              status: values?.status,
              selectedTeam: "",
              description: values?.description,
              priorityStatus: values?.priorityStatus,
            };

            setLoadValues(initialValues);
            setAttachments(savedAttachments);

            const membersList = (values?.teamMembers || []).map((item) => ({
              id: item.id,
              name: item.name,
              profession: item.designation,
              selected: false,
              image: item.attachment
                ? `data:${item.attachment.mimeType};base64,${item.attachment.data}`
                : null,
            }));
            setSelectedMembers(membersList);
            setisLoading(false);
          } else {
            console.warn(result.errorMessages?.[0] || "No records found");
          }
        } catch (error) {
          setisLoading(false);
          console.error("Error fetching tasks:", error);
        } finally {
          // setisLoading(false);
        }
      };

      fetchProjects();
    }
  }, []);

  const validationSchema = Yup.object().shape({
    taskName:
      from === "task"
        ? Yup.string().required("Task name is required")
        : Yup.string(),
    projectName:
      from === "project"
        ? Yup.string().required("Project name is required")
        : Yup.string(),
    startingDate: Yup.string().required("Starting date is required"),
    projectStatus: Yup.string().required("Status is required"),
    endingDate: Yup.string()
      .required("Ending date is required")
      .test(
        "is-after-start",
        "Ending date cannot be before starting date",
        function (value) {
          const { startingDate } = this.parent;
          if (!startingDate || !value) return true;

          const [startDay, startMonth, startYear] = startingDate
            .split("/")
            .map(Number);
          const [endDay, endMonth, endYear] = value.split("/").map(Number);

          const startDateObj = new Date(startYear, startMonth - 1, startDay);
          const endDateObj = new Date(endYear, endMonth - 1, endDay);

          return endDateObj >= startDateObj;
        }
      ),
  });

  useEffect(() => {
    if (route.params?.members) {
      setSelectedMembers(route.params.members);
    }
  }, [route.params?.members]);

  // Camera
  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Camera access is needed to take pictures."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const file = {
        name: result.assets[0].uri.split("/").pop(),
        uri: result.assets[0].uri,
        type: "image/jpeg",
      };
      setAttachments((prev) => [...prev, file]);
    }
  };

  // Gallery
  const openGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Gallery access is needed to select images."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const file = {
        name:
          result.assets[0].fileName || result.assets[0].uri.split("/").pop(),
        uri: result.assets[0].uri,
        type: result.assets[0].mimeType || "image/jpeg",
      };
      setAttachments((prev) => [...prev, file]);
    }
  };

  // Document Picker
  const openDocumentPicker = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "image/*",
      ],
      copyToCacheDirectory: true,
    });

    if (result.assets && result.assets.length > 0) {
      const file = {
        name: result.assets[0].name,
        uri: result.assets[0].uri,
        type: result.assets[0].mimeType || "application/octet-stream",
      };
      setAttachments((prev) => [...prev, file]);
    }
  };

  const handleAdd = async (values) => {
    // console.log("ddddd");
    // console.warn(values);
    // console.warn(selectedMembers);
    setisLoading(true);

    if (from == "project") {
      try {
        let formData = new FormData();
        for (let i = 0; i < attachments.length; i++) {
          const file = attachments[i];
          let fileUri = "";
          // if (file.saved) continue;
          if (file.saved) {
            const localUri = await downloadToCache(file.uri, file.name);
            fileUri = localUri;
          } else {
            fileUri = file.uri;
          }
          // console.warn(fileUri);
          const mimeType = getMimeType(file.name || file.uri);
          // console.warn(mimeType);
          const safeName =
            file.name?.replace(/[^a-zA-Z0-9._-]/g, "_") ||
            `file_${Date.now()}_${i}`;
          if (!fileUri || !mimeType || !safeName) {
            // console.warn(`❌ Skipping invalid file at index ${i}`, file);
            continue;
          }
          // console.warn(safeName);

          formData.append("files", {
            uri: fileUri,
            name: safeName,
            type: mimeType,
          });
        }
        // console.warn(formData);
        // Convert "dd/mm/yyyy" strings to ISO format "yyyy-MM-dd"
        const parseDMY = (str) => {
          const [day, month, year] = str.split("/").map(Number);
          return new Date(year, month - 1, day); // JS months are 0-indexed
        };

        const formatDate = (date) => {
          const d = new Date(date);
          const month = `${d.getMonth() + 1}`.padStart(2, "0");
          const day = `${d.getDate()}`.padStart(2, "0");
          const year = d.getFullYear();
          return `${year}-${month}-${day}`;
        };

        const project = {
          projectId: mode == "edit" ? item?.id : "",

          name: values?.projectName,
          startDate: formatDate(parseDMY(values?.startingDate)),
          // startDate:values?.startingDate,
          endDate: formatDate(parseDMY(values?.endingDate)),
          projectStatus: values?.projectStatus,
          status: values?.status,
          teamMembers: selectedMembers.map((m) => m.id),
          description: values?.description,
          priorityStatus: values?.priorityStatus,
          // endDate:values?.endingDate,
          // team: selectedTeam,
        };

        formData.append("project", JSON.stringify(project));
        // console.warn(formData);
        // const response = await fetch("http:192.168.0.100:8080/api/v1/project/");
        const response = await fetch(
          "http://16.16.91.39:8080/api/v1/project/save",
          {
            method: "POST",
            body: formData,
          }
        );

        const result = await response.json();
        // console.log(result);

        if (result.status === 200) {
          setisLoading(false);
          Dialog.show({
            type: ALERT_TYPE.SUCCESS,
            title: "Success",
            textBody:
              mode == "edit"
                ? "Project Details has been updated Successfully."
                : "Project Details has been added Successfully.",
            button: "Close",
            autoClose: 2000, // auto-close after 3 seconds
            closeOnOverlayTap: true,
          });
          // Alert.alert("Success", "Project created successfully!");
          setTimeout(() => {
            navigation.pop(); // or navigation.pop()
          }, 2000);
        } else {
          setisLoading(false);
          // Show error dialog
          Dialog.show({
            type: ALERT_TYPE.DANGER,
            title: "Error",
            textBody: "Something went wrong!",
            button: "Close",
            autoClose: 3000,
            closeOnOverlayTap: true,
          });
        }
      } catch (err) {
        setisLoading(false);
        console.error("Error creating project:", err);
        // Show error dialog
        Dialog.show({
          type: ALERT_TYPE.DANGER,
          title: "Error",
          textBody: "Something went wrong!",
          button: "Close",
          autoClose: 3000,
          closeOnOverlayTap: true,
        });
      }
    } else {
      // console.warn(values);
      try {
        let formData = new FormData();
        for (let i = 0; i < attachments.length; i++) {
          const file = attachments[i];
          let fileUri = "";
          // if (file.saved) continue;
          if (file.saved) {
            const localUri = await downloadToCache(file.uri, file.name);
            fileUri = localUri;
          } else {
            fileUri = file.uri;
          }
          // console.warn(fileUri);
          const mimeType = getMimeType(file.name || file.uri);
          // console.warn(mimeType);
          const safeName =
            file.name?.replace(/[^a-zA-Z0-9._-]/g, "_") ||
            `file_${Date.now()}_${i}`;
          if (!fileUri || !mimeType || !safeName) {
            // console.warn(`❌ Skipping invalid file at index ${i}`, file);
            continue;
          }
          // console.warn(safeName);

          formData.append("files", {
            uri: fileUri,
            name: safeName,
            type: mimeType,
          });
        }
        // Convert "dd/mm/yyyy" strings to ISO format "yyyy-MM-dd"
        const parseDMY = (str) => {
          const [day, month, year] = str.split("/").map(Number);
          return new Date(year, month - 1, day); // JS months are 0-indexed
        };

        const formatDate = (date) => {
          const d = new Date(date);
          const month = `${d.getMonth() + 1}`.padStart(2, "0");
          const day = `${d.getDate()}`.padStart(2, "0");
          const year = d.getFullYear();
          return `${year}-${month}-${day}`;
        };

        const task = {
          taskId: mode == "edit" ? item?.id : "",
          name: values?.taskName,
          startDate: formatDate(parseDMY(values?.startingDate)),
          endDate: formatDate(parseDMY(values?.endingDate)),
          // endDate:values?.endingDate,
          // team: selectedTeam,
          project: values?.selectedProject?.projectId,
          status: values?.status,
          taskStatus: values?.projectStatus,
          teamMembers: selectedMembers.map((m) => m.id),
          description: values?.description,
          priorityStatus: values?.priorityStatus,
        };
        formData.append("task", JSON.stringify(task));
        // console.warn(formData);

        const response = await fetch(
          "http://16.16.91.39:8080/api/v1/task/save",
          {
            method: "POST",
            body: formData,
          }
        );

        const result = await response.json();
        // console.log(result);

        if (result.status === 200) {
          setisLoading(false);
          Dialog.show({
            type: ALERT_TYPE.SUCCESS,
            title: "Success",
            textBody: "Task Details has been added Successfully.",
            button: "Close",
            autoClose: 2000, // auto-close after 3 seconds
            closeOnOverlayTap: true,
          });
          // Alert.alert("Success", "Project created successfully!");
          setTimeout(() => {
            navigation.pop(); // or navigation.pop()
          }, 2000);
        } else {
          setisLoading(false);
          Dialog.show({
            type: ALERT_TYPE.DANGER,
            title: "Error",
            textBody: "Something went wrong!",
            button: "Close",
            autoClose: 3000,
            closeOnOverlayTap: true,
          });
        }
      } catch (err) {
        setisLoading(false);
        console.error("Error creating project:", err);
        Dialog.show({
          type: ALERT_TYPE.DANGER,
          title: "Error",
          textBody: "Something went wrong!",
          button: "Close",
          autoClose: 3000,
          closeOnOverlayTap: true,
        });
      }
    }
  };

  const getMimeType = (path) => {
    if (!path || typeof path !== "string") return null;

    const extension = path.split(".").pop()?.toLowerCase();

    const mimeMap = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      txt: "text/plain",
      gif: "image/gif",
      bmp: "image/bmp",
      heic: "image/heic",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };

    return mimeMap[extension] || "application/octet-stream";
  };

  // ---------- UI Components ----------

  const attachmentSheet = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showAttachmentSheet}
      onRequestClose={() => setShowAttachmentSheet(false)}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => setShowAttachmentSheet(false)}
        style={styles.modalBackground}
      >
        <View style={{ justifyContent: "flex-end", flex: 1 }}>
          <TouchableOpacity activeOpacity={1} style={styles.sheetWrapStyle}>
            <Text style={Fonts.blackColor16SemiBold}>Choose attachment</Text>

            {optionSort({
              iconName: "camera",
              color: Colors.darkBlueColor,
              option: "Camera",
              onPress: () => {
                setShowAttachmentSheet(false);
                setTimeout(openCamera, 300);
              },
            })}
            {optionSort({
              iconName: "image",
              color: Colors.darkGreenColor,
              option: "Gallery",
              onPress: () => {
                setShowAttachmentSheet(false);
                setTimeout(openGallery, 300);
              },
            })}
            {optionSort({
              iconName: "folder",
              color: Colors.darkOrangeColor,
              option: "Files",
              onPress: () => {
                setShowAttachmentSheet(false);
                setTimeout(openDocumentPicker, 300);
              },
            })}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const attachmentsDisplay = () =>
    attachments.length > 0 && (
      <View
        style={{
          marginHorizontal: Sizes.fixPadding * 2,
          marginBottom: Sizes.fixPadding * 2,
        }}
      >
        <Text style={Fonts.blackColor16Medium}>Selected Files</Text>

        {attachments.map((file, index) => {
          const fileName = file.name?.toLowerCase() || "";
          const mimeType = file.type?.toLowerCase() || "";

          const isImage = mimeType.includes("image");
          const isPDF = mimeType.includes("pdf");
          const isWord =
            mimeType.includes("word") ||
            fileName.endsWith(".doc") ||
            fileName.endsWith(".docx");
          const isExcel =
            mimeType.includes("excel") ||
            fileName.endsWith(".xls") ||
            fileName.endsWith(".xlsx");

          const getFileIcon = () => {
            if (isImage) return "image";
            if (isPDF) return "picture-as-pdf";
            if (isWord) return "article";
            if (isExcel) return "grid-on";
            return "insert-drive-file";
          };

          const getIconColor = () => {
            if (isImage) return Colors.greenColor;
            if (isPDF) return Colors.redColor;
            if (isWord) return Colors.blueColor;
            if (isExcel) return Colors.darkGreenColor;
            return Colors.grayColor;
          };

          return (
            <View key={index} style={styles.attachmentRow}>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
                onPress={() => openFile(file)}
              >
                {isImage ? (
                  <Image
                    source={{ uri: file?.uri }}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 4,
                      marginRight: Sizes.fixPadding,
                    }}
                  />
                ) : (
                  <MaterialIcons
                    name={getFileIcon()}
                    size={24}
                    color={getIconColor()}
                    style={{ marginRight: Sizes.fixPadding }}
                  />
                )}

                <Text
                  style={{ ...Fonts.blackColor15Medium, flex: 1 }}
                  numberOfLines={1}
                >
                  {file.name}
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: Colors.grayColor,
                    marginLeft: 5,
                  }}
                >
                  {file.saved ? "(saved)" : "(new)"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => downloadToGallery(file)}
                style={{ marginHorizontal: Sizes.fixPadding }}
              >
                <MaterialIcons name="file-download" size={24} color="blue" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setAttachments((prev) => prev.filter((_, i) => i !== index));
                }}
                style={{ marginLeft: Sizes.fixPadding }}
              >
                <MaterialIcons name="close" size={24} color="red" />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    );

  const optionSort = ({ iconName, color, option, onPress }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={styles.optionRow}
    >
      <View style={styles.optionCircle}>
        <Ionicons name={iconName} color={color} size={22} />
      </View>
      <Text
        style={{
          ...Fonts.blackColor16Medium,
          flex: 1,
          marginLeft: Sizes.fixPadding + 5,
        }}
        numberOfLines={1}
      >
        {option}
      </Text>
    </TouchableOpacity>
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

  return (
    <AlertNotificationRoot>
      <View style={{ flex: 1, backgroundColor: Colors.bodyBackColor }}>
        <Header
          header={
            from === "task"
              ? mode === "edit"
                ? "Update task"
                : "Add new task"
              : from === "project"
              ? mode === "edit"
                ? "Update project"
                : "Add new project"
              : "Add new"
          }
          navigation={navigation}
        />

        <Formik
          enableReinitialize={true}
          initialValues={loadValues || initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) => {
            handleAdd(values);
          }}
        >
          {({
            handleChange,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => {
            return (
              <ScrollView
                showsVerticalScrollIndicator={false}
                automaticallyAdjustKeyboardInsets
              >
                {loadingDialog()}
                {from == "task" && (
                  <View style={{ margin: Sizes.fixPadding * 2 }}>
                    <Text style={Fonts.blackColor16Medium}>Task name</Text>
                    <View style={styles.infoBox}>
                      <TextInput
                        value={values.taskName}
                        onChangeText={handleChange("taskName")}
                        placeholder="Enter task name"
                        placeholderTextColor={Colors.grayColor}
                        style={{ ...Fonts.blackColor15Medium, padding: 0 }}
                        cursorColor={Colors.primaryColor}
                        selectionColor={Colors.primaryColor}
                      />
                    </View>
                    {touched.taskName && errors.taskName && (
                      <Text style={{ color: "red", fontSize: 12 }}>
                        {errors.taskName}
                      </Text>
                    )}
                  </View>
                )}

                {from == "task" && (
                  <View style={{ marginHorizontal: Sizes.fixPadding * 2.0 }}>
                    <Text style={{ ...Fonts.blackColor16Medium }}>
                      Select Project
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        setShowMenu(true);
                      }}
                      style={{
                        ...styles.infoBox,
                        ...CommonStyles.rowAlignCenter,
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{
                          ...(values?.selectedProject
                            ? { ...Fonts.blackColor15Medium }
                            : { ...Fonts.grayColor15Medium }),
                          flex: 1,
                        }}
                      >
                        {values.selectedProject
                          ? values.selectedProject?.name
                          : "Select project"}
                      </Text>
                      <Menu
                        visible={showMenu}
                        anchor={
                          <Ionicons
                            name="chevron-down"
                            color={Colors.grayColor}
                            size={20}
                          />
                        }
                        onRequestClose={() => {
                          setShowMenu(false);
                        }}
                      >
                        <View
                          style={{
                            paddingTop: Sizes.fixPadding - 5.0,
                            borderRadius: Sizes.fixPadding,
                          }}
                        >
                          <ScrollView showsVerticalScrollIndicator={false}>
                            {selectedProject.map((option, index) => (
                              <MenuItem
                                key={`${index}`}
                                textStyle={{ ...Fonts.blackColor16Medium }}
                                onPress={() => {
                                  setFieldValue("selectedProject", option);
                                  setShowMenu(false);
                                }}
                              >
                                {option.name}
                              </MenuItem>
                            ))}
                          </ScrollView>
                        </View>
                      </Menu>
                    </TouchableOpacity>
                  </View>
                )}
                {from == "project" && (
                  <View
                    style={{
                      marginHorizontal: Sizes.fixPadding * 2.0,
                      marginTop: Sizes.fixPadding * 2.0,
                    }}
                  >
                    <Text style={{ ...Fonts.blackColor16Medium }}>
                      Project name
                    </Text>
                    <View style={styles.infoBox}>
                      <TextInput
                        value={values.projectName}
                        onChangeText={handleChange("projectName")}
                        placeholder="Enter project name"
                        placeholderTextColor={Colors.grayColor}
                        style={{ ...Fonts.blackColor15Medium, padding: 0 }}
                        cursorColor={Colors.primaryColor}
                        selectionColor={Colors.primaryColor}
                      />
                    </View>
                    {touched.projectName && errors.projectName && (
                      <Text style={{ color: "red", fontSize: 12 }}>
                        {errors.projectName}
                      </Text>
                    )}
                  </View>
                )}

                <View
                  style={{
                    marginHorizontal: Sizes.fixPadding * 2.0,
                    marginTop: Sizes.fixPadding * 2.0,
                  }}
                >
                  <Text style={{ ...Fonts.blackColor16Medium }}>
                    Description
                  </Text>
                  <View style={styles.infoBox}>
                    <TextInput
                      value={values.description}
                      onChangeText={handleChange("description")}
                      placeholder="Enter description"
                      placeholderTextColor={Colors.grayColor}
                      style={{ ...Fonts.blackColor15Medium, padding: 0 }}
                      cursorColor={Colors.primaryColor}
                      selectionColor={Colors.primaryColor}
                      multiline={true}
                      numberOfLines={5}
                    />
                  </View>
                  {touched.description && errors.description && (
                    <Text style={{ color: "red", fontSize: 12 }}>
                      {errors.description}
                    </Text>
                  )}
                </View>

                <View style={{ margin: Sizes.fixPadding * 2 }}>
                  <Text style={Fonts.blackColor16Medium}>Starting date</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      setDateSelectionFor("start");
                      setShowCalendar(true);
                    }}
                    style={{
                      ...styles.infoBox,
                      paddingVertical: Sizes.fixPadding + 3,
                    }}
                  >
                    <Text
                      style={
                        values.startingDate
                          ? Fonts.blackColor15Medium
                          : Fonts.grayColor15Medium
                      }
                    >
                      {values.startingDate || "Enter starting date"}
                    </Text>
                  </TouchableOpacity>
                  {touched.startingDate && errors.startingDate && (
                    <Text style={{ color: "red", fontSize: 12 }}>
                      {errors.startingDate}
                    </Text>
                  )}
                </View>

                <View
                  style={{
                    marginHorizontal: Sizes.fixPadding * 2,
                    marginTop: 0,
                  }}
                >
                  <Text style={Fonts.blackColor16Medium}>Ending date</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      setDateSelectionFor("end");
                      setShowCalendar(true);
                    }}
                    style={{
                      ...styles.infoBox,
                      paddingVertical: Sizes.fixPadding + 3,
                    }}
                  >
                    <Text
                      style={
                        values.endingDate
                          ? Fonts.blackColor15Medium
                          : Fonts.grayColor15Medium
                      }
                    >
                      {values.endingDate || "Enter ending date"}
                    </Text>
                  </TouchableOpacity>
                  {touched.endingDate && errors.endingDate && (
                    <Text style={{ color: "red", fontSize: 12 }}>
                      {errors.endingDate}
                    </Text>
                  )}
                </View>

                <View style={{ margin: Sizes.fixPadding * 2 }}>
                  <Text style={Fonts.blackColor16Medium}>Attachment</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowAttachmentSheet(true)}
                    style={{
                      ...styles.infoBox,
                      ...CommonStyles.rowAlignCenter,
                    }}
                  >
                    <View style={styles.attachmentIconWrapper}>
                      <MaterialIcons
                        name="attach-file"
                        size={18}
                        color={Colors.primaryColor}
                        style={{ transform: [{ rotate: "50deg" }] }}
                      />
                    </View>
                    <Text
                      style={{
                        ...Fonts.grayColor15Medium,
                        flex: 1,
                        marginLeft: Sizes.fixPadding,
                      }}
                      numberOfLines={1}
                    >
                      Attach file
                    </Text>
                  </TouchableOpacity>
                </View>
                {attachmentsDisplay()}

                <View style={{ margin: Sizes.fixPadding * 2 }}>
                  <Text style={Fonts.blackColor16Medium}>
                    Select team member
                  </Text>
                  <Touchable
                    onPress={() =>
                      navigation.push("InviteMember", { inviteFor: "addTask" })
                    }
                    style={{
                      ...styles.infoBox,
                      ...CommonStyles.rowAlignCenter,
                    }}
                  >
                    {selectedMembers.length === 0 ? (
                      <Text style={{ ...Fonts.grayColor15Medium, flex: 1 }}>
                        Select member
                      </Text>
                    ) : (
                      <View style={{ ...CommonStyles.rowAlignCenter, flex: 1 }}>
                        {selectedMembers.slice(0, 4).map((item, index) => (
                          <Image
                            key={index}
                            source={{ uri: item.image }}
                            style={{
                              ...styles.selectedMemberStyle,
                              left: -(index * 6),
                            }}
                          />
                        ))}
                        {selectedMembers.length > 4 && (
                          <View
                            style={{
                              ...styles.selectedMemberStyle,
                              ...CommonStyles.center,
                              left: -25,
                            }}
                          >
                            <Text style={Fonts.blackColor12SemiBold}>
                              +{selectedMembers.length - 4}
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                    <View style={styles.addIconOuterCircle}>
                      <View style={styles.addIconInnerCircle}>
                        <MaterialIcons
                          name="add"
                          color={Colors.whiteColor}
                          size={12}
                        />
                      </View>
                    </View>
                  </Touchable>
                </View>
                <View style={{ margin: Sizes.fixPadding * 2 }}>
                  <Text style={Fonts.blackColor16Medium}>Progress Status</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowStatusMenu(true)}
                    style={{
                      ...styles.infoBox,
                      ...CommonStyles.rowAlignCenter,
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        ...(values?.projectStatus
                          ? { ...Fonts.blackColor15Medium }
                          : { ...Fonts.grayColor15Medium }),
                        flex: 1,
                      }}
                    >
                      {values.projectStatus || "Select status"}
                    </Text>
                    <Menu
                      visible={showStatusMenu}
                      anchor={
                        <Ionicons
                          name="chevron-down"
                          color={Colors.grayColor}
                          size={20}
                        />
                      }
                      onRequestClose={() => setShowStatusMenu(false)}
                    >
                      {from === "task" &&
                        ["TODO", "INPROGRESS", "COMPLETED", "HOLD"].map(
                          (option, index) => (
                            <MenuItem
                              key={index}
                              textStyle={{ ...Fonts.blackColor16Medium }}
                              onPress={() => {
                                setFieldValue("projectStatus", option);
                                setShowStatusMenu(false);
                              }}
                            >
                              {option}
                            </MenuItem>
                          )
                        )}
                      {from === "project" &&
                        ["TODO", "COMPLETED"].map((option, index) => (
                          <MenuItem
                            key={index}
                            textStyle={{ ...Fonts.blackColor16Medium }}
                            onPress={() => {
                              setFieldValue("projectStatus", option);
                              setShowStatusMenu(false);
                            }}
                          >
                            {option}
                          </MenuItem>
                        ))}
                    </Menu>
                  </TouchableOpacity>
                  {touched.projectStatus && errors.projectStatus && (
                    <Text style={{ color: "red", fontSize: 12 }}>
                      {errors.projectStatus}
                    </Text>
                  )}
                </View>
                {from === "task" && (
                  <View style={{ margin: Sizes.fixPadding * 2 }}>
                    <Text style={Fonts.blackColor16Medium}>
                      Activity Priority
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setShowPriorityMenu(true)}
                      style={{
                        ...styles.infoBox,
                        ...CommonStyles.rowAlignCenter,
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{
                          ...(values?.priorityStatus
                            ? { ...Fonts.blackColor15Medium }
                            : { ...Fonts.grayColor15Medium }),
                          flex: 1,
                        }}
                      >
                        {values.priorityStatus || "Select Priority"}
                      </Text>
                      <Menu
                        visible={showPriorityMenu}
                        anchor={
                          <Ionicons
                            name="chevron-down"
                            color={Colors.grayColor}
                            size={20}
                          />
                        }
                        onRequestClose={() => setShowPriorityMenu(false)}
                      >
                        {
                          from === "task" &&
                            //  ||
                            //   (from === "project"
                            ["LOW", "MEDIUM", "HIGH"].map((option, index) => (
                              <MenuItem
                                key={index}
                                textStyle={{ ...Fonts.blackColor16Medium }}
                                onPress={() => {
                                  setFieldValue("priorityStatus", option);
                                  setShowPriorityMenu(false);
                                }}
                              >
                                {option}
                              </MenuItem>
                            ))
                          // )
                        }
                        {
                          from === "project" &&
                            //  ||
                            //   (from === "project"
                            ["LOW", "MEDIUM", "HIGH"].map((option, index) => (
                              <MenuItem
                                key={index}
                                textStyle={{ ...Fonts.blackColor16Medium }}
                                onPress={() => {
                                  setFieldValue("priorityStatus", option);
                                  setShowPriorityMenu(false);
                                }}
                              >
                                {option}
                              </MenuItem>
                            ))
                          // )
                        }
                      </Menu>
                    </TouchableOpacity>
                    {touched.priorityStatus && errors.priorityStatus && (
                      <Text style={{ color: "red", fontSize: 12 }}>
                        {errors.priorityStatus}
                      </Text>
                    )}
                  </View>
                )}
                <View
                  style={{
                    margin: Sizes.fixPadding * 2.0,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ ...Fonts.blackColor16Medium, flex: 1 }}>
                    Status
                  </Text>
                  <Switch
                    value={values.status}
                    onValueChange={(val) => setFieldValue("status", val)}
                    trackColor={{
                      false: Colors.grayColor,
                      true: Colors.primaryColor,
                    }}
                    thumbColor={Colors.whiteColor}
                  />
                  <Text
                    style={{ marginLeft: 170, ...Fonts.blackColor15Medium }}
                  >
                    {values.status ? "Active" : "Inactive"}
                  </Text>
                </View>

                <Button
                  buttonText={
                    from === "task"
                      ? mode === "edit"
                        ? "Update task"
                        : "Add  task"
                      : from === "project"
                      ? mode === "edit"
                        ? "Update project"
                        : "Add  project"
                      : "Add new"
                  }
                  onPress={handleSubmit}
                />

                {attachmentSheet()}

                <Modal
                  animationType="slide"
                  transparent
                  visible={showCalendar}
                  onRequestClose={() => setShowCalendar(false)}
                >
                  <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setShowCalendar(false)}
                    style={styles.modalBackground}
                  >
                    <View style={{ justifyContent: "center", flex: 1 }}>
                      <TouchableOpacity
                        activeOpacity={1}
                        style={styles.dialogStyle}
                      >
                        <Calendar
                          monthFormat="MMMM yyyy"
                          renderArrow={(direction) =>
                            direction === "left" ? (
                              <MaterialIcons
                                name="arrow-back-ios"
                                color={Colors.grayColor}
                                size={18}
                              />
                            ) : (
                              <MaterialIcons
                                name="arrow-forward-ios"
                                color={Colors.grayColor}
                                size={18}
                              />
                            )
                          }
                          hideExtraDays
                          disableMonthChange
                          firstDay={1}
                          onPressArrowLeft={(subtractMonth) => subtractMonth()}
                          onPressArrowRight={(addMonth) => addMonth()}
                          enableSwipeMonths
                          dayComponent={({ date }) => (
                            <TouchableOpacity
                              activeOpacity={0.9}
                              onPress={() => {
                                setSelectedDate(
                                  `${date.day}/${date.month}/${date.year}`
                                );
                                setDefaultDate(date.day);
                              }}
                              style={{
                                ...styles.calenderDateWrapStyle,
                                backgroundColor:
                                  date.day === defaultDate
                                    ? Colors.primaryColor
                                    : Colors.whiteColor,
                              }}
                            >
                              <Text
                                style={
                                  date.day === defaultDate
                                    ? Fonts.whiteColor16SemiBold
                                    : Fonts.blackColor16Medium
                                }
                              >
                                {date.day}
                              </Text>
                            </TouchableOpacity>
                          )}
                          theme={{
                            calendarBackground: Colors.whiteColor,
                            textSectionTitleColor: Colors.grayColor,
                            monthTextColor: Colors.blackColor,
                            textMonthFontFamily: "Poppins-SemiBold",
                            textDayHeaderFontFamily: "Poppins-SemiBold",
                            textMonthFontSize: 16,
                            textDayHeaderFontSize: 12,
                          }}
                        />

                        <View style={styles.dialogButtonWrapper}>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => setShowCalendar(false)}
                            style={{
                              ...styles.dialogButtonStyle,
                              backgroundColor: Colors.whiteColor,
                              marginRight: Sizes.fixPadding * 1.5,
                            }}
                          >
                            <Text style={Fonts.blackColor16SemiBold}>
                              Cancel
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              const chosenDate = selectedDate || todayDate;
                              if (dateSelectionFor === "start") {
                                setFieldValue("startingDate", chosenDate);
                              } else {
                                setFieldValue("endingDate", chosenDate);
                              }
                              setShowCalendar(false);
                            }}
                            style={{
                              ...styles.dialogButtonStyle,
                              backgroundColor: Colors.primaryColor,
                            }}
                          >
                            <Text style={Fonts.whiteColor16SemiBold}>Ok</Text>
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                </Modal>
              </ScrollView>
            );
          }}
        </Formik>
      </View>
    </AlertNotificationRoot>
  );
};

export default AddNewScreen;

const styles = StyleSheet.create({
  infoBox: {
    borderWidth: 1,
    borderColor: Colors.grayColor,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding,
    marginTop: Sizes.fixPadding,
  },
  sheetWrapStyle: {
    backgroundColor: Colors.whiteColor,
    padding: Sizes.fixPadding * 2,
    borderTopRightRadius: Sizes.fixPadding,
    borderTopLeftRadius: Sizes.fixPadding,
  },
  optionCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    ...CommonStyles.center,
    backgroundColor: Colors.lightGrayColor,
  },
  optionRow: {
    ...CommonStyles.rowAlignCenter,
    marginTop: Sizes.fixPadding * 2,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  dialogStyle: {
    marginHorizontal: Sizes.fixPadding * 2,
    backgroundColor: Colors.whiteColor,
    borderRadius: Sizes.fixPadding,
    padding: Sizes.fixPadding * 2,
  },
  dialogButtonWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: Sizes.fixPadding * 2,
  },
  dialogButtonStyle: {
    paddingVertical: Sizes.fixPadding,
    paddingHorizontal: Sizes.fixPadding * 2,
    borderRadius: Sizes.fixPadding,
  },
  calenderDateWrapStyle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    ...CommonStyles.center,
  },
  attachmentRow: {
    ...CommonStyles.rowAlignCenter,
    marginTop: Sizes.fixPadding,
    backgroundColor: Colors.whiteColor,
    padding: Sizes.fixPadding,
    borderRadius: Sizes.fixPadding,
    ...CommonStyles.shadow,
  },
  attachmentIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.lightGrayColor,
    ...CommonStyles.center,
  },
  selectedMemberStyle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.whiteColor,
  },
  addIconOuterCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryColor,
    ...CommonStyles.center,
  },
  addIconInnerCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primaryColor,
    ...CommonStyles.center,
  },
  textArea: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    minHeight: 100,
    marginBottom: 20,
  },
});
