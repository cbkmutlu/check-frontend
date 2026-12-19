<template>
   <Container v-bind:loading="isLoading">
      <Header>
         <template v-slot:title>{{ t("app.employeeList") }}</template>
         <template v-slot:append>
            <SearchInput v-model="filter" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:text="t('app.add')"
               color="primary"
               density="default"
               variant="flat"
               @click="employeeDialog?.open()" />
         </template>
      </Header>

      <Content>
         <DataTable
            v-bind:filter="filter"
            v-bind:headers="headers"
            v-bind:items="employeeAll"
            @row-delete="deleteHandler"
            @row-edit="employeeDialog?.open($event)">
            <template v-slot:item.name="{ item }">{{ item.name }} {{ item.surname }}</template>

            <template v-slot:item.type.name="{ item }">
               <v-chip v-bind:color="{ [EEmployeeType.approver]: 'primary', [EEmployeeType.preparer]: 'success', [EEmployeeType.responsible]: undefined }[item.type.code]">
                  {{ item.type.name }}
               </v-chip>
            </template>

            <template v-slot:item.source_list="{ item }">
               {{ item.source_list && item.source_list.map((source: any) => source.name).join(", ") }}
            </template>
         </DataTable>
      </Content>

      <EmployeeDialog ref="employeeDialog" />
   </Container>
</template>

<script lang="ts" setup>
import SearchInput from "@/components/Form/SearchInput.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import DataTable from "@/components/Table/DataTable.vue";
import { IEmployee, useDeleteEmployee, useGetEmployeeAll } from "@/services/EmployeeService";
const EmployeeDialog = defineAsyncComponent(() => import("@/pages/Employee/EmployeeDialog.vue"));
/*
type apiden number olarak geliyor, tablo içinde arama ve tabloda enum karşılığını göstermek gerekiyor
- TEmployeeEnum şeklinde yeni bir tip tanımlıyoruz => type: { code: number; name: string; };
- employeeAll verisini TEmployeeEnum tipine dönüştürüyoruz
- veriyi değiştiriyoruz
   type: {
      code: item.type,
      name: t(`enum.${EEmployeeType[item.type]}`)
   } as unknown as any
- tabloda type.name şeklinde gösteriyoruz
- <template v-slot:item.type.name="{ item }"> içerisinde item.type.name şeklinde erişiyoruz

diğer yöntem sadece tabloda göstermek için kullanılıyor, arama için kullanılamıyor
- hiçbir veri değiştirmiyoruz
- tabloda type şeklinde gösteriyoruz
- <template v-slot:item.type="{ item }"> içerisinde t(`enum.${EEmployeeType[item.type]}`) şeklinde erişiyoruz
*/
type TEmployeeEnum = IEmployee & {
   type: {
      code: number;
      name: string;
   };
};

// hooks
const { t } = useI18n();
const confirmStore = useConfirmStore();
const snackbarStore = useSnackbarStore();

// states
const filter = ref();
const headers = computed((): THeader<TEmployeeEnum>[] => [
   { title: t("app.name"), minWidth: 200, key: "name", merge: ["name", "surname"] },
   { title: t("app.type"), width: 150, key: "type.name" },
   { title: t("app.jobTitle"), minWidth: 200, key: "title" },
   { title: t("app.source", 2), minWidth: 200, key: "source_list" },
   { title: t("app.createDate"), key: "created_at", width: 150, date: "fullDate" },
   { title: t("app.updateDate"), key: "updated_at", width: 150, date: "fullDate" },
   { key: "actions", width: 60 }
]);
const employeeDialog = ref<InstanceType<typeof EmployeeDialog>>();

// services
const employeeAll = ref([] as TEmployeeEnum[]);
const { isLoading } = useGetEmployeeAll({
   onSuccess: (list) => {
      employeeAll.value = list.map((item) => ({
         ...item,
         type: {
            code: item.type,
            name: t(`enum.${EEmployeeType[item.type]}`)
         } as unknown as any
      }));
   }
});
const { mutateAsync: deleteEmployee } = useDeleteEmployee();

// handlers
const deleteHandler = async (item: IEmployee) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteEmployee({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};
</script>
