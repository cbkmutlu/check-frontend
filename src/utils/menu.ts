import { i18n } from "@/plugins/i18n";

const appMenu: TList[] = [
   {
      type: "subheader",
      title: "Lotomax"
   },
   {
      type: "divider"
   },
   {
      title: () => i18n.global.t("app.procedure", 2),
      props: {
         prependIcon: "$procedure",
         to: "/procedure"
      }
   },
   // company
   {
      title: () => i18n.global.t("app.companyDefinition", 2),
      props: {
         prependIcon: "$company",
         to: { name: "companyList" }
      }
   },
   // facility
   {
      title: () => i18n.global.t("app.facility", 2),
      props: {
         prependIcon: "$mapPin",
         to: { name: "facilityList" }
      }
   },
   // employee
   {
      title: () => i18n.global.t("app.employee", 2),
      props: {
         prependIcon: "$userGroup",
         to: { name: "employeeList" }
      }
   },
   // source
   {
      title: () => i18n.global.t("app.source", 2),
      props: {
         prependIcon: "$bolt",
         to: { name: "sourceList" }
      }
   },
   // method
   {
      title: () => i18n.global.t("app.method", 2),
      props: {
         prependIcon: "$detail",
         to: { name: "methodList" }
      }
   },
   // pictogram
   {
      title: () => i18n.global.t("app.pictogram", 2),
      props: {
         prependIcon: "$pictogram",
         to: { name: "pictogramList" }
      }
   },
   // equipment
   {
      title: () => i18n.global.t("app.equipment", 2),
      props: {
         prependIcon: "$tools",
         to: { name: "equipmentList" }
      }
   }
];

export default appMenu;
