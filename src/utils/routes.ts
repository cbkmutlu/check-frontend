import LoginLayout from "@/components/Layout/LoginLayout.vue";
import { i18n } from "@/plugins/i18n";

const appRoutes: RouteRecordRaw[] = [
   {
      path: "login",
      name: "login",
      meta: {
         requiredAuth: false,
         guestOnly: true,
         layout: LoginLayout
      },
      component: getComponent(() => import("@/pages/User/UserLogin.vue"))
   },
   {
      path: "procedure",
      meta: {
         title: () => i18n.global.t("app.procedure", 2),
         breadcrumb: () => i18n.global.t("app.procedure")
      },
      children: [
         {
            path: "",
            name: "procedureList",
            component: getComponent(() => import("@/pages/Procedure/ProcedureList.vue"))
         },
         {
            path: ":id([0-9]+)",
            name: "procedureDetail",
            component: getComponent(() => import("@/pages/Procedure/ProcedureDetail.vue"))
         },
         {
            path: "create",
            name: "procedureCreate",
            component: getComponent(() => import("@/pages/Procedure/ProcedureDetail.vue"))
         }
      ]
   },
   {
      path: "definition",
      meta: {
         title: () => i18n.global.t("app.definitions", 2),
         breadcrumb: () => i18n.global.t("app.definitions")
      },
      children: [
         {
            path: "employee",
            name: "employeeList",
            component: getComponent(() => import("@/pages/Employee/EmployeeList.vue"))
         },
         {
            path: "facility",
            name: "facilityList",
            component: getComponent(() => import("@/pages/Facility/FacilityList.vue"))
         },
         {
            path: "source",
            name: "sourceList",
            component: getComponent(() => import("@/pages/Source/SourceList.vue"))
         },
         {
            path: "method",
            name: "methodList",
            component: getComponent(() => import("@/pages/Method/MethodList.vue"))
         },
         {
            path: "pictogram",
            name: "pictogramList",
            component: getComponent(() => import("@/pages/Pictogram/PictogramList.vue"))
         },
         {
            path: "equipment",
            name: "equipmentList",
            component: getComponent(() => import("@/pages/Equipment/EquipmentList.vue"))
         },
         {
            path: "company",
            name: "companyList",
            component: getComponent(() => import("@/pages/Company/CompanyList.vue"))
         }
      ]
   }
];

export default appRoutes;
