<template>
   <RecordDialog
      ref="recordDialog"
      @after-leave="reset">
      <v-row no-gutters>
         <v-col md="4">
            <ListTitle v-bind:header="t('app.name')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="employee.name"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.surname')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="employee.surname"
               v-bind:rules="[appRules.required()]"
               v-ucwords />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.jobTitle')" />
         </v-col>
         <v-col md="8">
            <v-text-field
               v-model="employee.title"
               v-uppercase />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.type')" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="employee.type"
               v-bind:items="typeAll"
               v-bind:rules="[appRules.required()]"
               item-title="name"
               item-value="code"
               return-object
               @update:model-value="employee.source_list = []" />
         </v-col>

         <v-col md="4">
            <ListTitle v-bind:header="t('app.source', 2)" />
         </v-col>
         <v-col md="8">
            <SelectInput
               v-model="employee.source_list"
               v-model:filter-raw="sourceFilter"
               v-bind:disabled="employee.type?.code !== EEmployeeType.responsible"
               v-bind:items="sourceAll"
               v-bind:loading="sourceLoading"
               avatar-image="image"
               item-title="name"
               multiple
               return-object
               @empty="sourceDialog?.open(undefined, sourceFilter)" />
         </v-col>
      </v-row>
   </RecordDialog>

   <SourceDialog ref="sourceDialog" />
</template>

<script lang="ts" setup>
import SelectInput from "@/components/Form/SelectInput.vue";
import RecordDialog from "@/components/Layout/Dialog/RecordDialog.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import { IEmployee, IEmployeeStore, useCreateEmployee, useGetEmployeeById, useUpdateEmployee } from "@/services/EmployeeService";
import { useGetSourceAll } from "@/services/SourceService";
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));
/*
type apiden number olarak geliyor arama yapıldığında return-object olmayan SelectInput'ta sıkıntı yaşanıyor
arama yapılıp hiç bir item bulunamadığında modellenen değer kayboluyor
- enum ile object liste oluşturmamız gerekiyor => enumDisplay.resolve(EEmployeeType, (key) => t(`enum.${EEmployeeType[key]}`));
- liste object olarak oluşuyor => type: { code: number; name: string; };
- oluşan listeyi SelectInput'a gönderiyoruz (tüm veriler)
- TEmployeeEnum şeklinde yeni bir tip tanımlıyoruz => type: { code: number; name: string; };
- employeeAll verisini TEmployeeEnum tipine dönüştürüyoruz
- veriyi değiştiriyoruz
   type: {
      code: item.type,
      name: t(`enum.${EEmployeeType[item.type]}`)
   } as unknown as any
*/
type TEmployeeEnum = Omit<IEmployee, "type"> & {
   type: {
      code: number;
      name: string;
   };
};

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const enumDisplay = useEnumDisplay();

// states
const employeeInitial = {} as TEmployeeEnum;
const employee = ref({ ...employeeInitial });
const employeeId = computed(() => employee.value.id);
const enabled = computed(() => !!employeeId.value);
const typeAll = enumDisplay.resolve(EEmployeeType, (key) => t(`enum.${EEmployeeType[key]}`));
const sourceFilter = ref();
const sourceDialog = ref<InstanceType<typeof SourceDialog>>();
const recordDialog = ref<InstanceType<typeof RecordDialog>>();

// services
const { isLoading } = useGetEmployeeById({
   enabled: enabled,
   params: {
      id: employeeId
   },
   onSuccess: (item) => {
      employee.value = {
         ...item,
         type: {
            code: item.type,
            name: t(`enum.${EEmployeeType[item.type]}`)
         }
      };
   }
});
const { mutateAsync: createEmployee } = useCreateEmployee();
const { mutateAsync: updateEmployee } = useUpdateEmployee();
const { data: sourceAll, isLoading: sourceLoading } = useGetSourceAll();

// handlers
const open = async (item?: IEmployee, name?: string, type?: EEmployeeType, source?: number) => {
   try {
      if (item?.id) {
         employee.value.id = item?.id;
      }

      if (name) {
         employee.value.name = ucWords(name);

         if (name.trim().includes(" ")) {
            const parts = name.split(/\s+/);
            employee.value.surname = ucWords(parts.pop());
            employee.value.name = ucWords(parts.join(" "));
         }
      }

      if (type) {
         employee.value.type = {
            code: type,
            name: t(`enum.${EEmployeeType[type]}`)
         };
      }

      if (source) {
         employee.value.source_list = sourceAll.value?.filter((item) => item.id === source)!;
      }

      const confirm = await recordDialog.value?.open({
         width: 800,
         title: enabled.value ? t("app.employeeUpdate") : t("app.employeeCreate"),
         loading: isLoading
      });

      if (confirm) {
         const payload: IEmployeeStore = {
            id: employee.value.id,
            company_id: 0,
            name: employee.value.name,
            surname: employee.value.surname,
            title: employee.value.title,
            type: (employee.value.type as unknown as { code: number; name: string })?.code,
            employee_source: employee.value.type.code === EEmployeeType.responsible ? employee.value.source_list?.map((item) => item.id) : []
         };

         if (enabled.value) {
            await updateEmployee(payload);
            snackbarStore.success(t("app.recordUpdated"));
         } else {
            await createEmployee(payload);
            snackbarStore.success(t("app.recordCreated"));
         }
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      recordDialog.value?.close();
   }
};

const reset = () => {
   employee.value = { ...employeeInitial };
};

defineExpose({ open, isLoading });
</script>
