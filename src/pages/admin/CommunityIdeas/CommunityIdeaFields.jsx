import { Controller } from 'react-hook-form';
import {
  AlertCircle,
  DollarSign,
  Gauge,
  Lightbulb,
  MapPin,
  Tag,
  Target,
  Users,
} from 'lucide-react';
import { FormField } from '../../../components/ui';

const categoryOptions = [
  'Health',
  'Education',
  'Infrastructure',
  'Agriculture',
  'Economic Development',
];

const priorityOptions = ['High', 'Medium', 'Low'];
const feasibilityOptions = ['Pending', 'Under Review', 'Approved', 'Rejected'];

const ControlledField = ({ control, name, rules, ...props }) => (
  <Controller
    control={control}
    name={name}
    rules={rules}
    render={({ field, fieldState }) => (
      <FormField {...props} {...field} error={fieldState.error} />
    )}
  />
);

const CommunityIdeaFields = ({ control }) => (
  <div className="space-y-5 py-2">
    <ControlledField
      label="Idea title"
      name="title"
      control={control}
      placeholder="e.g. Solar-powered borehole for the primary school"
      icon={Lightbulb}
    />

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <ControlledField
        label="Submitted by"
        required
        name="name"
        control={control}
        rules={{ required: 'Submitter name is required' }}
        placeholder="Full name"
        icon={Users}
      />
      <ControlledField
        label="Community"
        required
        name="community"
        control={control}
        rules={{ required: 'Community is required' }}
        placeholder="e.g. Oke-Elerin"
        icon={MapPin}
      />
    </div>

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <ControlledField label="Category" type="select" name="category" control={control} icon={Tag}>
        {categoryOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </ControlledField>
      <ControlledField label="Priority" type="select" name="priority" control={control} icon={AlertCircle}>
        {priorityOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </ControlledField>
    </div>

    <ControlledField
      label="Beneficiaries"
      required
      name="beneficiary"
      control={control}
      rules={{ required: 'Beneficiaries are required' }}
      placeholder="Who will benefit? E.g. Students, Women, Traders"
      icon={Users}
    />

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <ControlledField
        label="Estimated budget (₦)"
        type="number"
        name="estimatedBudget"
        control={control}
        rules={{ min: { value: 0, message: 'Budget cannot be negative' } }}
        placeholder="0"
        icon={DollarSign}
      />
      <ControlledField
        label="Feasibility status"
        type="select"
        name="feasibilityStatus"
        control={control}
        icon={Gauge}
      >
        {feasibilityOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </ControlledField>
    </div>

    <ControlledField
      label="Challenge / Problem"
      type="textarea"
      required
      name="challenge"
      control={control}
      rules={{ required: 'The challenge is required' }}
      placeholder="Describe the problem. Who is affected, and how is it showing up today?"
      rows={4}
    />
    <ControlledField
      label="Proposed solution"
      type="textarea"
      required
      name="solution"
      control={control}
      rules={{ required: 'A proposed solution is required' }}
      placeholder="What solution do you suggest?"
      rows={4}
      icon={Target}
    />
  </div>
);

export default CommunityIdeaFields;
